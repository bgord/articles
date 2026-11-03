import * as tools from "@bgord/tools";
import type * as Ports from "+sources/ports";
import type { SourceCrawlSelectionStrategy } from "./source-crawl-selection.strategy";

type DatedFeedItem = Ports.FeedItemType & Required<Pick<Ports.FeedItemType, "publishedAt">>;

export class SourceCrawlSelectionNewestStrategy implements SourceCrawlSelectionStrategy {
  static readonly LIMIT = 20;

  private readonly end: tools.Timestamp;

  constructor(now: tools.Timestamp) {
    this.end = tools.Day.fromTimestamp(now).getEnd();
  }

  select(items: ReadonlyArray<Ports.FeedItemType>): ReadonlyArray<Ports.FeedItemType> {
    return items
      .filter((item) => this.includes(item))
      .toSorted((a, b) => b.publishedAt - a.publishedAt)
      .slice(0, SourceCrawlSelectionNewestStrategy.LIMIT);
  }

  private includes(item: Ports.FeedItemType): item is DatedFeedItem {
    if (item.publishedAt === undefined) return false;

    return tools.Timestamp.fromValueSafe(item.publishedAt).isBeforeOrEqual(this.end);
  }
}
