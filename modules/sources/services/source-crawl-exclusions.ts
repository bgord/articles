import type * as Ports from "+sources/ports";
import type { SourceCrawlExclusionStrategy } from "./source-crawl-exclusion.strategy";
import { SourceCrawlExclusionYoutubeShortStrategy } from "./source-crawl-exclusion-youtube-short.strategy";

export class SourceCrawlExclusions {
  private static readonly strategies: ReadonlyArray<SourceCrawlExclusionStrategy> = [
    new SourceCrawlExclusionYoutubeShortStrategy(),
  ];

  static excludes(item: Ports.FeedItemType): boolean {
    // Stryker disable next-line MethodExpression: some and every are indistinguishable with a single strategy
    return SourceCrawlExclusions.strategies.some((strategy) => strategy.excludes(item));
  }
}
