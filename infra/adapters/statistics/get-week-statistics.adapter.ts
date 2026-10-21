import * as tools from "@bgord/tools";
import { and, between, eq, sql } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Statistics from "+statistics";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetWeekStatisticsQueryDrizzle implements Statistics.Queries.GetWeekStatistics {
  async execute(userId: Auth.VO.UserIdType, week: tools.Week): Promise<Statistics.Queries.WeekStatistics> {
    const start = tools.Day.fromTimestamp(week.getStart()).toIsoId();
    const end = tools.Day.fromTimestamp(week.getEnd()).toIsoId();

    const [totals] = await db
      .select({
        added: sql<number>`coalesce(sum(${Schema.statisticsDaily.added}), 0)`,
        opened: sql<number>`coalesce(sum(${Schema.statisticsDaily.opened}), 0)`,
        read: sql<number>`coalesce(sum(${Schema.statisticsDaily.read}), 0)`,
        dismissed: sql<number>`coalesce(sum(${Schema.statisticsDaily.dismissed}), 0)`,
        delivered: sql<number>`coalesce(sum(${Schema.statisticsDaily.delivered}), 0)`,
      })
      .from(Schema.statisticsDaily)
      .where(
        and(eq(Schema.statisticsDaily.userId, userId), between(Schema.statisticsDaily.day, start, end)),
      );

    return {
      added: tools.Int.nonNegative(totals?.added ?? 0),
      opened: tools.Int.nonNegative(totals?.opened ?? 0),
      read: tools.Int.nonNegative(totals?.read ?? 0),
      dismissed: tools.Int.nonNegative(totals?.dismissed ?? 0),
      delivered: tools.Int.nonNegative(totals?.delivered ?? 0),
    };
  }
}

export const GetWeekStatisticsQuery = new GetWeekStatisticsQueryDrizzle();
