import type * as VO from "+sources/value-objects";

export interface ListActiveSourceIds {
  execute(): Promise<ReadonlyArray<VO.SourceIdType>>;
}
