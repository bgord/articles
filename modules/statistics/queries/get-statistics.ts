import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { ArticleCounters } from "+statistics/value-objects";

export type Statistics = ArticleCounters & {
  unread: tools.IntegerNonNegativeType;
  favorites: tools.IntegerNonNegativeType;
  addedPerDay: tools.IntegerNonNegativeType | null;
};

export interface GetStatistics {
  execute(userId: Auth.VO.UserIdType): Promise<Statistics>;
}
