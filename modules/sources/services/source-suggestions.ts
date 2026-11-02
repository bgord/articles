import type * as Queries from "+sources/queries";
import type * as VO from "+sources/value-objects";
import { SourceQuality } from "./source-quality";
import { SourceUrlParts } from "./source-url-parts";

export type SourceSuggestion = {
  host: VO.SourceHostType;
  feedUrl: VO.SourceUrlType;
};

export class SourceSuggestions {
  static readonly LIMIT = 10;
  static readonly MINIMUM_ARTICLES = 5;
  static readonly MINIMUM_QUALITY = 40;

  static from(facts: Queries.SourceSuggestionFacts): ReadonlyArray<SourceSuggestion> {
    const followed = new Set(facts.followed.map((url) => SourceUrlParts.from(url).host));

    return facts.hosts
      .filter((fact) => !facts.dismissed.has(fact.host))
      .filter((fact) => !followed.has(fact.host))
      .filter((fact) => fact.articles.total >= SourceSuggestions.MINIMUM_ARTICLES)
      .flatMap((fact) => {
        if (fact.feedUrl === null) return [];

        const quality = new SourceQuality(fact.articles);
        const value = quality.value();

        if (value === null || value < SourceSuggestions.MINIMUM_QUALITY) return [];

        return [{ host: fact.host, feedUrl: fact.feedUrl, value, kept: quality.kept() }];
      })
      .toSorted((a, b) => b.value - a.value || b.kept - a.kept)
      .slice(0, SourceSuggestions.LIMIT)
      .map(({ host, feedUrl }) => ({ host, feedUrl }));
  }
}
