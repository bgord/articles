import type * as VO from "+sources/value-objects";

export interface SourceIconReaderPort {
  read(url: VO.SourceIconUrlType): Promise<VO.SourceIconFile | null>;
}
