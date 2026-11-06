import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type StoredSourceIcon = { bytes: Uint8Array; contentType: string };

export interface GetSourceIcon {
  execute(userId: Auth.VO.UserIdType, sourceId: VO.SourceIdType): Promise<StoredSourceIcon | null>;
}
