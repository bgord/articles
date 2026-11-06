import type * as VO from "+sources/value-objects";
import type { SourceIconFile } from "./source-icons";

export interface SourceIconReaderPort {
  read(url: VO.SourceUrlType): Promise<SourceIconFile | null>;
}
