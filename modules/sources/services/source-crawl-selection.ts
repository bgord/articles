import type * as tools from "@bgord/tools";
import type { SourceCrawlSelectionStrategy } from "./source-crawl-selection.strategy";
import { SourceCrawlSelectionNewestStrategy } from "./source-crawl-selection-newest.strategy";
import { SourceCrawlSelectionWindowStrategy } from "./source-crawl-selection-window.strategy";

export class SourceCrawlSelection {
  static for(
    now: tools.Timestamp,
    lastAddedAt: tools.TimestampValueType | null,
  ): SourceCrawlSelectionStrategy {
    if (lastAddedAt === null) return new SourceCrawlSelectionNewestStrategy(now);

    return new SourceCrawlSelectionWindowStrategy(now, lastAddedAt);
  }
}
