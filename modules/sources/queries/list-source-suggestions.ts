import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type SourceSuggestion = {
  host: VO.SourceHostType;
  read: tools.IntegerNonNegativeType;
  considered: tools.IntegerNonNegativeType;
  feedUrl: VO.SourceUrlType;
};

export interface ListSourceSuggestions {
  execute(userId: Auth.VO.UserIdType): Promise<Array<SourceSuggestion>>;
}
