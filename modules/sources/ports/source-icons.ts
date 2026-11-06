import type * as VO from "+sources/value-objects";

export interface SourceIconsPort {
  found(sourceId: VO.SourceIdType, icon: VO.SourceIcon): Promise<void>;
  missed(sourceId: VO.SourceIdType): Promise<void>;
}
