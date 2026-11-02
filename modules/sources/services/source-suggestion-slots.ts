import type * as Articles from "+articles";
import type * as Queries from "+sources/queries";
import { SourceSuggestionCandidates } from "./source-suggestion-candidates";
import { SourceSuggestionEligibility } from "./source-suggestion-eligibility";
import { SourceSuggestions } from "./source-suggestions";
import { SourceUrlParts } from "./source-url-parts";

export class SourceSuggestionSlots {
  static readonly LIMIT = 10;

  private readonly open: number;

  constructor(private readonly facts: Queries.SourceSuggestionFacts) {
    this.open = Math.max(0, SourceSuggestionSlots.LIMIT - facts.pending);
  }

  isFull(): boolean {
    return this.open === 0;
  }

  fill(counts: ReadonlyArray<Articles.OHQ.ArticleHostCounts>): Array<Queries.SourceSuggestion> {
    const sourceHosts = new Map(
      this.facts.sources.map((source) => [source.id, SourceUrlParts.from(source.url).host]),
    );

    const eligibility = new SourceSuggestionEligibility(new Set(sourceHosts.values()), this.facts.suggested);

    const selected = SourceSuggestions.rank(
      SourceSuggestionCandidates.from(counts, sourceHosts, this.facts.feeds).filter((candidate) =>
        eligibility.isEligible(candidate),
      ),
    );

    return selected
      .flatMap(({ host, read, considered, feedUrl }) =>
        feedUrl === null ? [] : [{ host, read, considered, feedUrl }],
      )
      .slice(0, this.open);
  }
}
