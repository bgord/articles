import type * as tools from "@bgord/tools";
import type * as VO from "+sources/value-objects";

export interface ListSourceIdsDueIconCheck {
  execute(refreshCutoff: tools.TimestampValueType): Promise<ReadonlyArray<VO.SourceIdType>>;
}
