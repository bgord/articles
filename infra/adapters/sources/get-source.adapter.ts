import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class GetSourceQueryDrizzle implements Sources.Queries.GetSource {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
  ): Promise<Sources.Queries.SourceGetResponse | null> {
    const now = this.deps.Clock.now();
    const qualitySince = now.subtract(Sources.Services.SourceQuality.WINDOW).ms;
    const recentSince = now.subtract(Sources.VO.SourceRecentWindow).ms;

    const [source] = await db
      .select({
        id: Schema.sources.id,
        url: Schema.sources.url,
        revision: Schema.sources.revision,
        createdAt: Schema.sources.createdAt,
        total: sql<number>`count(case when ${Schema.articles.createdAt} >= ${qualitySince} then 1 end)`,
        unread: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${qualitySince}
            and ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.unread} then 1 end)
        `,
        read: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${qualitySince}
            and ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.read} then 1 end)
        `,
        delivered: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${qualitySince}
            and ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.delivered} then 1 end)
        `,
        recent: sql<number>`count(case when ${Schema.articles.createdAt} >= ${recentSince} then 1 end)`,
        lastAddedAt: sql<tools.TimestampValueType | null>`max(${Schema.articles.createdAt})`,
        failingSince: Schema.sourceCrawlFailures.failingSince,
        lastError: Schema.sourceCrawlFailures.lastError,
      })
      .from(Schema.sources)
      .leftJoin(Schema.sourceCrawlFailures, eq(Schema.sourceCrawlFailures.sourceId, Schema.sources.id))
      .leftJoin(
        Schema.articles,
        and(
          eq(Schema.articles.sourceId, Schema.sources.id),
          eq(Schema.articles.userId, Schema.sources.userId),
        ),
      )
      .where(
        and(
          eq(Schema.sources.id, sourceId),
          eq(Schema.sources.userId, userId),
          eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
        ),
      )
      .groupBy(Schema.sources.id);

    if (!source) return null;

    const articles = await db
      .select({
        id: Schema.articles.id,
        url: Schema.articles.url,
        title: Schema.articles.title,
        status: Schema.articles.status,
        createdAt: Schema.articles.createdAt,
      })
      .from(Schema.articles)
      .where(and(eq(Schema.articles.userId, userId), eq(Schema.articles.sourceId, sourceId)))
      .orderBy(desc(Schema.articles.createdAt), desc(Schema.articles.id))
      .limit(Sources.VO.SourceArticlesPreviewLimit);

    const quality = new Sources.Services.SourceQuality({
      total: tools.Int.nonNegative(source.total),
      unread: tools.Int.nonNegative(source.unread),
      read: tools.Int.nonNegative(source.read),
      delivered: tools.Int.nonNegative(source.delivered),
    });

    const recent = tools.Int.nonNegative(source.recent);

    return {
      data: {
        id: source.id,
        url: Sources.Services.SourceUrlParts.from(source.url),
        revision: source.revision,
        createdAt: source.createdAt,
        quality: quality.value(),
        cadence: {
          value: Sources.Services.SourceCadence.from(recent, source.lastAddedAt),
          recent,
          window: tools.Int.positive(Sources.VO.SourceRecentWindow.days),
        },
        alarms: {
          quality: quality.isAlarming(),
          failing: new Sources.Services.SourceFailing(now, source.failingSince).isAlarming(),
        },
        failure:
          source.failingSince === null || source.lastError === null
            ? null
            : { since: source.failingSince, error: source.lastError },
        lastAddedAt: source.lastAddedAt,
        counts: {
          kept: quality.kept(),
          considered: quality.considered(),
          window: tools.Int.positive(Sources.Services.SourceQuality.WINDOW.days),
        },
      },
      articles,
    };
  }
}

export function createGetSourceQuery(deps: Dependencies): Sources.Queries.GetSource {
  return new GetSourceQueryDrizzle(deps);
}
