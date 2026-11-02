import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type SourceSuggestion = {
  host: VO.SourceHostType;
  feedUrl: VO.SourceUrlType;
};

export interface ListSourceSuggestions {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<SourceSuggestion>>;
}
