import type * as Ports from "+sources/ports";

export interface SourceCrawlSelectionStrategy {
  select(items: ReadonlyArray<Ports.FeedItemType>): ReadonlyArray<Ports.FeedItemType>;
}
