import type * as tools from "@bgord/tools";
import type * as VO from "+sources/value-objects";

export type SourceIconFile = { bytes: Uint8Array; contentType: tools.Mime | null };

export interface SourceIconReaderPort {
  read(url: VO.SourceIconUrlType): Promise<SourceIconFile | null>;
}
