import type * as Auth from "+auth";
import type * as Queries from "+sources/queries";
import type * as VO from "+sources/value-objects";

export interface SourceSuggestionsPort {
  suggest(userId: Auth.VO.UserIdType, suggestions: ReadonlyArray<Queries.SourceSuggestion>): Promise<void>;
  dismiss(userId: Auth.VO.UserIdType, host: VO.SourceHostType): Promise<void>;
  accept(userId: Auth.VO.UserIdType, host: VO.SourceHostType, url: VO.SourceUrlType): Promise<void>;
}
