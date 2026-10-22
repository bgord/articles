import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type ActiveSource = { url: VO.SourceUrlType; userId: Auth.VO.UserIdType };

export interface GetActiveSource {
  execute(sourceId: VO.SourceIdType): Promise<ActiveSource | null>;
}
