import * as tools from "@bgord/tools";
import type * as Ports from "+sources/ports";

export class SourceCrawlWindow {
  static readonly LOOKBACK = tools.Duration.Days(90);

  private readonly range: tools.DateRange;

  constructor(now: tools.Timestamp) {
    this.range = new tools.DateRange(
      now.subtract(SourceCrawlWindow.LOOKBACK),
      tools.Day.fromTimestamp(now).getEnd(),
    );
  }

  includes(item: Ports.FeedItemType): boolean {
    if (item.publishedAt === undefined) return false;

    return this.range.contains(tools.Timestamp.fromValueSafe(item.publishedAt));
  }
}
