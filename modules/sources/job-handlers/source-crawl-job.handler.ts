import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Sources from "+sources";
import { SourceCrawlSummary } from "../services/source-crawl-summary";
import { SourceCrawlWindow } from "../services/source-crawl-window";

const EXPECTED_REJECTIONS: ReadonlyArray<string> = [
  Articles.Invariants.ArticleUrlIsUnique.message,
  Articles.Invariants.ArticleHostNotBlacklisted.message,
  Articles.Invariants.ArticleTitleNotBlacklisted.message,
  Articles.Ports.MetatagsScraperError.NotFound,
  Articles.Ports.MetatagsScraperError.NotHtml,
];

type Dependencies = {
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleAddCommandType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  Logger: bg.LoggerPort;
  FeedReader: Sources.Ports.FeedReaderPort;
  GetActiveSourceQuery: Sources.Queries.GetActiveSource;
  SourceCrawlFailures: Sources.Ports.SourceCrawlFailuresPort;
  SourceCrawlRejections: Sources.Ports.SourceCrawlRejectionsPort;
};

export const SourceCrawlJobHandler =
  (deps: Dependencies) =>
  async (job: Sources.Jobs.SourceCrawlJobType): Promise<void> => {
    const correlationId = bg.CorrelationStorage.get();
    const base = { component: "sources", operation: "source_crawl_job_handler", correlationId };

    const source = await deps.GetActiveSourceQuery.execute(job.payload.sourceId);
    if (!source) return;

    const feed = await deps.FeedReader.read(source.url).catch(async (error) => {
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

    const items = feed.filter((item) =>
      new SourceCrawlWindow(deps.Clock.now(), source.lastAddedAt).includes(item),
    );

    const summary = new SourceCrawlSummary(feed.length, items.length);

    for (const item of items) {
      if (await deps.SourceCrawlRejections.has(job.payload.sourceId, item.url)) {
        summary.recordRejected();
        continue;
      }

      const articleUrl = v.safeParse(Articles.VO.ArticleUrlValue, item.url);

      if (!articleUrl.success) {
        summary.recordRejected();
        deps.Logger.debug({
          ...base,
          message: "Source crawl item skipped: invalid url",
          metadata: { sourceId: job.payload.sourceId, url: item.url },
        });
        continue;
      }

      const commentsUrl = v.safeParse(Articles.VO.ArticleUrlValue, item.commentsUrl);

      const command = bg.command(
        Articles.Commands.ArticleAddCommand,
        {
          payload: {
            articleId: v.parse(Articles.VO.ArticleId, deps.IdProvider.generate()),
            url: articleUrl.output,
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
        if (error instanceof Error && EXPECTED_REJECTIONS.includes(error.message)) {
          await deps.SourceCrawlRejections.add(job.payload.sourceId, item.url);
          summary.recordRejected();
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
