import * as tools from "@bgord/tools";
import type * as Ports from "+sources/ports";

export class SourceCrawlWindow {
  static readonly LOOKBACK = tools.Duration.Days(90);
  static readonly SLACK = tools.Duration.Days(1);

  private readonly range: tools.DateRange;

  constructor(now: tools.Timestamp, lastAddedAt: tools.TimestampValueType | null) {
    const lookback = now.subtract(SourceCrawlWindow.LOOKBACK);
    const processed =
      lastAddedAt === null
        ? lookback
        : tools.Timestamp.fromValueSafe(lastAddedAt).subtract(SourceCrawlWindow.SLACK);

    this.range = new tools.DateRange(
      processed.isAfter(lookback) ? processed : lookback,
      tools.Day.fromTimestamp(now).getEnd(),
    );
  }

  includes(item: Ports.FeedItemType): boolean {
    if (item.publishedAt === undefined) return false;

    return this.range.contains(tools.Timestamp.fromValueSafe(item.publishedAt));
  }
}
