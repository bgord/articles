import type * as VO from "+sources/value-objects";
import type { SourceSuggestionCandidate } from "./source-suggestion-candidates";

export class SourceSuggestionEligibility {
  static readonly MINIMUM_INDIRECT = 5;
  static readonly MINIMUM_READ_SHARE = 40;

  constructor(
    private readonly followed: ReadonlySet<VO.SourceHostType>,
    private readonly suggested: ReadonlySet<VO.SourceHostType>,
  ) {}

  isEligible(candidate: SourceSuggestionCandidate): boolean {
    if (candidate.indirect < SourceSuggestionEligibility.MINIMUM_INDIRECT) return false;
    if (candidate.considered === 0) return false;
    if (candidate.read * 100 < SourceSuggestionEligibility.MINIMUM_READ_SHARE * candidate.considered) {
      return false;
    }

    return !(this.followed.has(candidate.host) || this.suggested.has(candidate.host));
  }
}
