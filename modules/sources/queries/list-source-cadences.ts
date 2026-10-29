import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export interface ListSourceCadences {
  execute(
    userId: Auth.VO.UserIdType,
    sourceIds: ReadonlyArray<VO.SourceIdType>,
  ): Promise<ReadonlyMap<VO.SourceIdType, VO.SourceCadenceEnum>>;
}
