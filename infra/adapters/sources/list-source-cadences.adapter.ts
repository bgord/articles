import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq, inArray, sql } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ListSourceCadencesQueryDrizzle implements Sources.Queries.ListSourceCadences {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceIds: ReadonlyArray<Sources.VO.SourceIdType>,
  ): Promise<ReadonlyMap<Sources.VO.SourceIdType, Sources.VO.SourceCadenceEnum>> {
    const recentSince = this.deps.Clock.now().subtract(Sources.Services.SourceCadence.WINDOW).ms;

    const rows = await db
      .select({
        id: Schema.sources.id,
        recent: sql<number>`count(case when ${Schema.articles.createdAt} >= ${recentSince} then 1 end)`,
        lastAddedAt: sql<tools.TimestampValueType | null>`max(${Schema.articles.createdAt})`,
      })
      .from(Schema.sources)
      .leftJoin(
        Schema.articles,
        and(
          eq(Schema.articles.sourceId, Schema.sources.id),
          eq(Schema.articles.userId, Schema.sources.userId),
        ),
      )
      .where(and(eq(Schema.sources.userId, userId), inArray(Schema.sources.id, sourceIds)))
      .groupBy(Schema.sources.id);

    return new Map(
      rows.map((row) => [
        row.id,
        Sources.Services.SourceCadence.from(tools.Int.nonNegative(row.recent), row.lastAddedAt),
      ]),
    );
  }
}

export function createListSourceCadencesQuery(deps: Dependencies): Sources.Queries.ListSourceCadences {
  return new ListSourceCadencesQueryDrizzle(deps);
}
