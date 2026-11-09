import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { eq, sql } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Statistics from "+statistics";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class GetVisitCountersQueryDrizzle implements Statistics.Queries.GetVisitCounters {
  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Statistics.VO.VisitCounters> {
    const now = this.deps.Clock.now();
    const today = tools.Day.fromTimestamp(now).toIsoId();

    const [totals] = await db
      .select({
        visits: sql<number>`coalesce(sum(${Schema.statisticsDailyVisits.visits}), 0)`,
        today: sql<number>`coalesce(sum(case when ${Schema.statisticsDailyVisits.day} = ${today} then ${Schema.statisticsDailyVisits.visits} end), 0)`,
        firstDay: sql<tools.DayIsoIdType | null>`min(${Schema.statisticsDailyVisits.day})`,
      })
      .from(Schema.statisticsDailyVisits)
      .where(eq(Schema.statisticsDailyVisits.userId, userId));

    return {
      today: tools.Int.nonNegative(totals?.today ?? 0),
      perDay: new Statistics.Services.StatisticsAddedPerDayCalculator(
        tools.Int.nonNegative(totals?.visits ?? 0),
        totals?.firstDay ?? null,
        now,
      ).calculate(),
    };
  }
}

export function createGetVisitCountersQuery(deps: Dependencies): Statistics.Queries.GetVisitCounters {
  return new GetVisitCountersQueryDrizzle(deps);
}
