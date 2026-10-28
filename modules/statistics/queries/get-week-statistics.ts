import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { ArticleCounters } from "+statistics/value-objects";

export interface GetWeekStatistics {
  execute(userId: Auth.VO.UserIdType, week: tools.Week): Promise<ArticleCounters>;
}
