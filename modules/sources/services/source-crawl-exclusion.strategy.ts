import type * as Ports from "+sources/ports";

export interface SourceCrawlExclusionStrategy {
  excludes(item: Ports.FeedItemType): boolean;
}
