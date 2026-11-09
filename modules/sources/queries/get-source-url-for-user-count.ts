import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export interface GetSourceUrlForUserCount {
  execute(userId: Auth.VO.UserIdType, url: VO.SourceUrlValueType): Promise<tools.IntegerNonNegativeType>;
}
