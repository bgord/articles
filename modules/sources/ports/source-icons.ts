import type * as tools from "@bgord/tools";
import type * as VO from "+sources/value-objects";

export type SourceIconFile = { bytes: Uint8Array; contentType: tools.Mime };

export interface SourceIconsPort {
  found(sourceId: VO.SourceIdType, icon: SourceIconFile): Promise<void>;
  missed(sourceId: VO.SourceIdType): Promise<void>;
}
