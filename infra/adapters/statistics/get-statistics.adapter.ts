import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Statistics from "+statistics";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class GetStatisticsQueryDrizzle implements Statistics.Queries.GetStatistics {
  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Statistics.Queries.StatisticsGetResponse> {
    const [[totals], unread] = await Promise.all([
      db
        .select({
          added: sql<number>`coalesce(sum(${Schema.statisticsDaily.added}), 0)`,
          opened: sql<number>`coalesce(sum(${Schema.statisticsDaily.opened}), 0)`,
          read: sql<number>`coalesce(sum(${Schema.statisticsDaily.read}), 0)`,
          dismissed: sql<number>`coalesce(sum(${Schema.statisticsDaily.dismissed}), 0)`,
          delivered: sql<number>`coalesce(sum(${Schema.statisticsDaily.delivered}), 0)`,
          firstDay: sql<tools.DayIsoIdType | null>`min(${Schema.statisticsDaily.day})`,
        })
        .from(Schema.statisticsDaily)
        .where(eq(Schema.statisticsDaily.userId, userId)),
      db.$count(
        Schema.articles,
        and(
          eq(Schema.articles.userId, userId),
          eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
        ),
      ),
    ]);

    const added = tools.Int.nonNegative(totals?.added ?? 0);

    return {
      added,
      opened: tools.Int.nonNegative(totals?.opened ?? 0),
      read: tools.Int.nonNegative(totals?.read ?? 0),
      dismissed: tools.Int.nonNegative(totals?.dismissed ?? 0),
      delivered: tools.Int.nonNegative(totals?.delivered ?? 0),
      unread: tools.Int.nonNegative(unread),
      addedPerDay: totals?.firstDay ? this.getAddedPerDay(added, totals.firstDay) : null,
    };
  }

  private getAddedPerDay(added: tools.IntegerNonNegativeType, firstDay: tools.DayIsoIdType) {
    const today = tools.Day.fromTimestamp(this.deps.Clock.now());
    const days = today.getStart().difference(tools.Day.fromIsoId(firstDay).getStart()).days + 1;

    return tools.Int.nonNegative(Math.round(added / days));
  }
}

export function createGetStatisticsQuery(deps: Dependencies): Statistics.Queries.GetStatistics {
  return new GetStatisticsQueryDrizzle(deps);
}
