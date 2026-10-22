import * as bg from "@bgord/bun";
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
};

export const SourceCrawlJobHandler =
  (deps: Dependencies) =>
  async (job: Sources.Jobs.SourceCrawlJobType): Promise<void> => {
    const source = await deps.GetActiveSourceQuery.execute(job.payload.sourceId);
    if (!source) return;

    const window = new SourceCrawlWindow(deps.Clock.now());
    const items = await deps.FeedReader.read(source.url);

    for (const item of items.filter((item) => window.includes(item))) {
      const metadata = { sourceId: job.payload.sourceId, url: item.url };
      const url = v.safeParse(Articles.VO.ArticleUrlValue, item.url);

      if (!url.success) {
        deps.Logger.info({
          message: "Source crawl item skipped: invalid url",
          component: "sources",
          operation: "source_crawl_job_handler",
          metadata,
        });
        continue;
      }

      const articleId = v.parse(Articles.VO.ArticleId, deps.IdProvider.generate());
      const command = bg.command(
        Articles.Commands.ArticleAddCommand,
        {
          payload: {
            articleId,
            url: url.output,
            source: { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId: job.payload.sourceId },
            userId: source.userId,
          },
        },
        deps,
      );

      try {
        await deps.CommandBus.emit(command);
      } catch (error) {
        if (error instanceof Error && EXPECTED_REJECTIONS.includes(error.message)) {
          deps.Logger.info({
            message: `Source crawl item skipped: ${error.message}`,
            component: "sources",
            operation: "source_crawl_job_handler",
            metadata,
          });
          continue;
        }

        deps.Logger.error({
          message: "Source crawl item failed",
          component: "sources",
          operation: "source_crawl_job_handler",
          error,
          metadata,
        });
      }
    }
  };
