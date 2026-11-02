import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type SourceSuggestionFacts = {
  sources: ReadonlyArray<{ id: VO.SourceIdType; url: VO.SourceUrlType }>;
  feeds: ReadonlyMap<VO.SourceHostType, VO.SourceUrlType>;
  suggested: ReadonlySet<VO.SourceHostType>;
  pending: tools.IntegerNonNegativeType;
};

export interface ListSourceSuggestionFacts {
  execute(userId: Auth.VO.UserIdType): Promise<SourceSuggestionFacts>;
}
