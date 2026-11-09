import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type ActiveSource = {
  url: VO.SourceUrlValueType;
  userId: Auth.VO.UserIdType;
  lastAddedAt: tools.TimestampValueType | null;
};

export interface GetActiveSource {
  execute(sourceId: VO.SourceIdType): Promise<ActiveSource | null>;
}
