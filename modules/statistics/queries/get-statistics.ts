import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { ArticleCounters, VisitCounters } from "+statistics/value-objects";

export type Statistics = ArticleCounters & {
  unread: tools.IntegerNonNegativeType;
  favorites: tools.IntegerNonNegativeType;
  addedPerDay: tools.IntegerNonNegativeType | null;
  visits: VisitCounters;
};

export interface GetStatistics {
  execute(userId: Auth.VO.UserIdType): Promise<Statistics>;
}
