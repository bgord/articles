import * as tools from "@bgord/tools";
import type * as Ports from "+sources/ports";
import type { SourceCrawlSelectionStrategy } from "./source-crawl-selection.strategy";

export class SourceCrawlSelectionWindowStrategy implements SourceCrawlSelectionStrategy {
  static readonly LOOKBACK = tools.Duration.Days(90);
  static readonly SLACK = tools.Duration.Days(1);

  private readonly range: tools.DateRange;

  constructor(now: tools.Timestamp, lastAddedAt: tools.TimestampValueType) {
    const lookback = now.subtract(SourceCrawlSelectionWindowStrategy.LOOKBACK);
    const processed = tools.Timestamp.fromValueSafe(lastAddedAt).subtract(
      SourceCrawlSelectionWindowStrategy.SLACK,
    );

    this.range = new tools.DateRange(
      processed.isAfter(lookback) ? processed : lookback,
      tools.Day.fromTimestamp(now).getEnd(),
    );
  }

  select(items: ReadonlyArray<Ports.FeedItemType>): ReadonlyArray<Ports.FeedItemType> {
    return items.filter((item) => {
      if (item.publishedAt === undefined) return false;

      return this.range.contains(tools.Timestamp.fromValueSafe(item.publishedAt));
    });
  }
}
