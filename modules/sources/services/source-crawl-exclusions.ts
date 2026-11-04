import type * as Ports from "+sources/ports";
import type { SourceCrawlExclusionStrategy } from "./source-crawl-exclusion.strategy";
import { SourceCrawlExclusionYoutubeShortStrategy } from "./source-crawl-exclusion-youtube-short.strategy";

export class SourceCrawlExclusions {
  private static readonly strategies: ReadonlyArray<SourceCrawlExclusionStrategy> = [
    new SourceCrawlExclusionYoutubeShortStrategy(),
  ];

  static excludes(item: Ports.FeedItemType): boolean {
    return SourceCrawlExclusions.strategies.some((strategy) => strategy.excludes(item));
  }
}
