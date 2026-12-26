import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type SourceAddFacts = {
  sourceUrls: ReadonlyArray<VO.SourceUrlValueType>;
  hostsWithoutFeed: ReadonlyArray<VO.SourceHostType>;
};

export interface GetSourceAddFacts {
  execute(userId: Auth.VO.UserIdType, hosts: ReadonlyArray<VO.SourceHostType>): Promise<SourceAddFacts>;
}
