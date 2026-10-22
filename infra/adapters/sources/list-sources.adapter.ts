import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import * as Sources from "+sources";

type Dependencies = { Clock: bg.ClockPort };

class ListSourcesQueryDrizzle implements Sources.Queries.ListSources {
  static readonly RECENT = tools.Duration.Days(30);

  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Sources.Queries.SourceListResponse> {
    const since = this.deps.Clock.now().subtract(ListSourcesQueryDrizzle.RECENT).ms;

    const sources = await db
      .select({
        id: Schema.sources.id,
        url: Schema.sources.url,
        revision: Schema.sources.revision,
        createdAt: Schema.sources.createdAt,
        total: sql<number>`count(${Schema.articles.id})`,
        unread: sql<number>`
          count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.unread} then 1 end)
        `,
        read: sql<number>`
          count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.read} then 1 end)
        `,
        delivered: sql<number>`
          count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.delivered} then 1 end)
        `,
        recent: sql<number>`count(case when ${Schema.articles.createdAt} >= ${since} then 1 end)`,
      })
      .from(Schema.sources)
      .leftJoin(
        Schema.articles,
        and(
          eq(Schema.articles.sourceId, Schema.sources.id),
          eq(Schema.articles.userId, Schema.sources.userId),
        ),
      )
      .where(
        and(
          eq(Schema.sources.userId, userId),
          eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
        ),
      )
      .groupBy(Schema.sources.id)
      .orderBy(desc(Schema.sources.createdAt));

    return {
      data: sources.map((source) => {
        const quality = new Sources.Services.SourceQuality({
          total: tools.Int.nonNegative(source.total),
          unread: tools.Int.nonNegative(source.unread),
          read: tools.Int.nonNegative(source.read),
          delivered: tools.Int.nonNegative(source.delivered),
        });
        const recent = tools.Int.nonNegative(source.recent);

        return {
          id: source.id,
          url: source.url,
          revision: source.revision,
          createdAt: source.createdAt,
          quality: quality.value(),
          recent,
          alarm: quality.isAlarming(recent),
        };
      }),
    };
  }
}

export function createListSourcesQuery(deps: Dependencies): Sources.Queries.ListSources {
  return new ListSourcesQueryDrizzle(deps);
}
