import type * as Queries from "+sources/queries";
import type * as VO from "+sources/value-objects";
import { type SourceArticleCounts, SourceQuality } from "./source-quality";
import { SourceUrlParts } from "./source-url-parts";

export type SourceSuggestionCandidate = {
  host: VO.SourceHostType;
  feedUrl: VO.SourceUrlType;
  articles: SourceArticleCounts;
};

export class SourceSuggestions {
  static readonly LIMIT = 10;
  static readonly MINIMUM_ARTICLES = 5;
  static readonly MINIMUM_QUALITY = 40;

  static from(
    candidates: ReadonlyArray<SourceSuggestionCandidate>,
    followed: ReadonlyArray<VO.SourceUrlType>,
  ): Array<Queries.SourceSuggestion> {
    const followedHosts = new Set(followed.map((url) => SourceUrlParts.from(url).host));

    return candidates
      .filter((candidate) => !followedHosts.has(candidate.host))
      .filter((candidate) => candidate.articles.total >= SourceSuggestions.MINIMUM_ARTICLES)
      .flatMap((candidate) => {
        const quality = new SourceQuality(candidate.articles);
        const value = quality.value();

        if (value === null || value < SourceSuggestions.MINIMUM_QUALITY) return [];

        return [{ host: candidate.host, feedUrl: candidate.feedUrl, value, kept: quality.kept() }];
      })
      .toSorted((a, b) => b.value - a.value || b.kept - a.kept)
      .slice(0, SourceSuggestions.LIMIT)
      .map(({ host, feedUrl }) => ({ host, feedUrl }));
  }
}
