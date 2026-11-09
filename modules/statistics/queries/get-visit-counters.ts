import type * as Auth from "+auth";
import type { VisitCounters } from "+statistics/value-objects";

export interface GetVisitCounters {
  execute(userId: Auth.VO.UserIdType): Promise<VisitCounters>;
}
