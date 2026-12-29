import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Sources from "+sources";
import { ArticleTitleMax } from "+articles/value-objects/article-title.validation";
import { SourceCrawlExclusions } from "../services/source-crawl-exclusions";
import { SourceCrawlSelection } from "../services/source-crawl-selection";
import { SourceCrawlSummary } from "../services/source-crawl-summary";

type Dependencies = {
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleAddCommandType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  Logger: bg.LoggerPort;
  FeedReader: Sources.Ports.FeedReaderPort;
  GetActiveSourceQuery: Sources.Queries.GetActiveSource;
  SourceCrawlFailures: Sources.Ports.SourceCrawlFailuresPort;
  SourceCrawlRejections: Sources.Ports.SourceCrawlRejectionsPort;
  SourceFeedTitles: Sources.Ports.SourceFeedTitlesPort;
};

export const SourceCrawlJobHandler =
  (deps: Dependencies) =>
  async (job: Sources.Jobs.SourceCrawlJobType): Promise<void> => {
    const correlationId = bg.CorrelationStorage.get();
    const base = { component: "sources", operation: "source_crawl_job_handler", correlationId };

    const source = await deps.GetActiveSourceQuery.execute(job.payload.sourceId);
    if (!source) return;

    const feed = await deps.FeedReader.read(source.url).catch(async (error: unknown) => {
      const failure = tools.ErrorNormalizer.normalize(error);

      await deps.SourceCrawlFailures.record(
        job.payload.sourceId,
        failure.cause?.message ?? failure.message,
        correlationId,
      );
      deps.Logger.warn({
        ...base,
        message: "Source crawl feed failed",
        metadata: { sourceId: job.payload.sourceId, url: source.url, error: failure },
      });

      throw error;
    });
    await deps.SourceCrawlFailures.clear(job.payload.sourceId);

    if (feed.title) await deps.SourceFeedTitles.record(job.payload.sourceId, feed.title);

    const candidates = feed.items.filter((item) => !SourceCrawlExclusions.excludes(item));
    const items = SourceCrawlSelection.for(deps.Clock.now(), source.lastAddedAt).select(candidates);

    const summary = new SourceCrawlSummary(feed.items.length, items.length);

    for (const item of items) {
      const rejection = await deps.SourceCrawlRejections.get(job.payload.sourceId, item.url);

      if (rejection !== null) {
        summary.recordRejected(rejection);
        continue;
      }

      const articleUrl = v.safeParse(Articles.VO.ArticleUrlValue, item.url);

      if (!articleUrl.success) {
        summary.recordRejected(articleUrl.issues[0].message);
        deps.Logger.debug({
          ...base,
          message: "Source crawl item skipped: invalid url",
          metadata: { sourceId: job.payload.sourceId, url: item.url },
        });
        continue;
      }

      const title = Articles.Services.TextClip.to(Articles.VO.ArticleTitle, item.title, ArticleTitleMax);
      const commentsUrl = v.safeParse(Articles.VO.ArticleUrlValue, item.commentsUrl);

      const command = bg.command(
        Articles.Commands.ArticleAddCommand,
        {
          payload: {
            articleId: v.parse(Articles.VO.ArticleId, deps.IdProvider.generate()),
            url: articleUrl.output,
            title,
            commentsUrl: commentsUrl.success ? commentsUrl.output : undefined,
            source: { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId: job.payload.sourceId },
            userId: source.userId,
          },
        },
        deps,
      );

      try {
        await deps.CommandBus.emit(command);
        summary.recordAdded();
      } catch (error) {
        if (error instanceof Error && Articles.Services.ArticleAddRejections.includes(error.message)) {
          await deps.SourceCrawlRejections.add(job.payload.sourceId, item.url, error.message);
          summary.recordRejected(error.message);
          deps.Logger.debug({
            ...base,
            message: `Source crawl item skipped: ${error.message}`,
            metadata: { sourceId: job.payload.sourceId, url: item.url },
          });
          continue;
        }

        summary.recordFailed();
        deps.Logger.error({
          ...base,
          message: "Source crawl item failed",
          error,
          metadata: { sourceId: job.payload.sourceId, url: item.url },
        });
      }
    }

    deps.Logger.info({
      ...base,
      message: "Source crawl summary",
      metadata: { sourceId: job.payload.sourceId, url: source.url, ...summary.view() },
    });
  };
