import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";

export type WeekStatistics = {
  added: tools.IntegerNonNegativeType;
  opened: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  dismissed: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
};

export interface GetWeekStatistics {
  execute(userId: Auth.VO.UserIdType, week: tools.Week): Promise<WeekStatistics>;
}
