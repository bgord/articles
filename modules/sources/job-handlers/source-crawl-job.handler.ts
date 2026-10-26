import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Sources from "+sources";
import { SourceCrawlWindow } from "../services/source-crawl-window";

const EXPECTED_REJECTIONS: ReadonlyArray<string> = [
  Articles.Invariants.ArticleUrlIsUnique.message,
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
    const source = await deps.GetActiveSourceQuery.execute(job.payload.sourceId);
    if (!source) return;

    const duration = new bg.Stopwatch(deps);
    const window = new SourceCrawlWindow(deps.Clock.now(), source.lastAddedAt);
    const items = await deps.FeedReader.read(source.url).catch(async (error) => {
      const normalized = tools.ErrorNormalizer.normalize(error);

      await deps.SourceCrawlFailures.record(
        job.payload.sourceId,
        normalized.cause?.message ?? normalized.message,
        bg.CorrelationStorage.get(),
      );
      deps.Logger.warn({
        message: "Source crawl feed failed",
        correlationId: bg.CorrelationStorage.get(),
        component: "sources",
        operation: "source_crawl_job_handler",
        metadata: { sourceId: job.payload.sourceId, url: source.url, error: normalized },
      });
      throw error;
    });
    await deps.SourceCrawlFailures.clear(job.payload.sourceId);
    const inWindow = items.filter((item) => window.includes(item));
    const summary = { added: 0, rejected: 0, failed: 0 };

    for (const item of inWindow) {
      if (await deps.SourceCrawlRejections.has(job.payload.sourceId, item.url)) {
        summary.rejected++;
        continue;
      }

      const url = v.safeParse(Articles.VO.ArticleUrlValue, item.url);

      if (!url.success) {
        summary.rejected++;
        deps.Logger.debug({
          message: "Source crawl item skipped: invalid url",
          correlationId: bg.CorrelationStorage.get(),
          component: "sources",
          operation: "source_crawl_job_handler",
          metadata: { sourceId: job.payload.sourceId, url: item.url },
        });
        continue;
      }

      const command = bg.command(
        Articles.Commands.ArticleAddCommand,
        {
          payload: {
            articleId: v.parse(Articles.VO.ArticleId, deps.IdProvider.generate()),
            url: url.output,
            source: { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId: job.payload.sourceId },
            userId: source.userId,
          },
        },
        deps,
      );

      try {
        await deps.CommandBus.emit(command);
        summary.added++;
      } catch (error) {
        if (error instanceof Error && EXPECTED_REJECTIONS.includes(error.message)) {
          await deps.SourceCrawlRejections.add(job.payload.sourceId, item.url);
          summary.rejected++;
          deps.Logger.debug({
            message: `Source crawl item skipped: ${error.message}`,
            correlationId: bg.CorrelationStorage.get(),
            component: "sources",
            operation: "source_crawl_job_handler",
            metadata: { sourceId: job.payload.sourceId, url: item.url },
          });
          continue;
        }

        summary.failed++;
        deps.Logger.error({
          message: "Source crawl item failed",
          correlationId: bg.CorrelationStorage.get(),
          component: "sources",
          operation: "source_crawl_job_handler",
          error,
          metadata: { sourceId: job.payload.sourceId, url: item.url },
        });
      }
    }

    deps.Logger.info({
      message: "Source crawl summary",
      correlationId: bg.CorrelationStorage.get(),
      component: "sources",
      operation: "source_crawl_job_handler",
      metadata: {
        sourceId: job.payload.sourceId,
        url: source.url,
        fetched: items.length,
        inWindow: inWindow.length,
        ...summary,
        duration: duration.stop(),
      },
    });
  };
