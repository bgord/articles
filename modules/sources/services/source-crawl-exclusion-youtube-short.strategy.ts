import type * as Ports from "+sources/ports";
import type { SourceCrawlExclusionStrategy } from "./source-crawl-exclusion.strategy";

export class SourceCrawlExclusionYoutubeShortStrategy implements SourceCrawlExclusionStrategy {
  private static readonly URL = /^https:\/\/(www\.)?youtube\.com\/shorts\//;

  excludes(item: Ports.FeedItemType): boolean {
    return SourceCrawlExclusionYoutubeShortStrategy.URL.test(item.url);
  }
}
