import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { eq, sql } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Statistics from "+statistics";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  Clock: bg.ClockPort;
  GetUnreadArticleCountOHQ: Articles.OHQ.GetUnreadArticleCountOHQ;
  GetFavoriteArticleCountOHQ: Articles.OHQ.GetFavoriteArticleCountOHQ;
};

class GetStatisticsQueryDrizzle implements Statistics.Queries.GetStatistics {
  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Statistics.Queries.Statistics> {
    const now = this.deps.Clock.now();
    const today = tools.Day.fromTimestamp(now).toIsoId();

    const [[totals], unread, favorites, [visits]] = await Promise.all([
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
      this.deps.GetUnreadArticleCountOHQ.execute(userId),
      this.deps.GetFavoriteArticleCountOHQ.execute(userId),
      db
        .select({
          total: sql<number>`coalesce(sum(${Schema.statisticsDailyVisits.visits}), 0)`,
          today: sql<number>`coalesce(sum(case when ${Schema.statisticsDailyVisits.day} = ${today} then ${Schema.statisticsDailyVisits.visits} end), 0)`,
          firstDay: sql<tools.DayIsoIdType | null>`min(${Schema.statisticsDailyVisits.day})`,
        })
        .from(Schema.statisticsDailyVisits)
        .where(eq(Schema.statisticsDailyVisits.userId, userId)),
    ]);

    const added = tools.Int.nonNegative(totals?.added ?? 0);

    return {
      added,
      opened: tools.Int.nonNegative(totals?.opened ?? 0),
      read: tools.Int.nonNegative(totals?.read ?? 0),
      dismissed: tools.Int.nonNegative(totals?.dismissed ?? 0),
      delivered: tools.Int.nonNegative(totals?.delivered ?? 0),
      unread,
      favorites,
      addedPerDay: new Statistics.Services.StatisticsPerDayCalculator(
        added,
        totals?.firstDay ?? null,
        now,
      ).calculate(),
      visits: {
        today: tools.Int.nonNegative(visits?.today ?? 0),
        perDay: new Statistics.Services.StatisticsPerDayCalculator(
          tools.Int.nonNegative(visits?.total ?? 0),
          visits?.firstDay ?? null,
          now,
        ).calculate(),
      },
    };
  }
}

export function createGetStatisticsQuery(deps: Dependencies): Statistics.Queries.GetStatistics {
  return new GetStatisticsQueryDrizzle(deps);
}
