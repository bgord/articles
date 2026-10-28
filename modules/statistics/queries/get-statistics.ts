import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";

export type StatisticsGetResponse = {
  added: tools.IntegerNonNegativeType;
  opened: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  dismissed: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
  unread: tools.IntegerNonNegativeType;
  favorites: tools.IntegerNonNegativeType;
  addedPerDay: tools.IntegerNonNegativeType | null;
};

export interface GetStatistics {
  execute(userId: Auth.VO.UserIdType): Promise<StatisticsGetResponse>;
}
