// cSpell:ignore clickbaits
import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, type SQL, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { SourceIconPath } from "./source-icon-path";

type Dependencies = { Clock: bg.ClockPort };

export class SourceListItemsReader {
  constructor(private readonly deps: Dependencies) {}

  async list(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<Sources.Queries.SourceListItem>> {
    return this.read(userId);
  }

  async find(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
  ): Promise<Sources.Queries.SourceListItem | null> {
    const [source] = await this.read(userId, eq(Schema.sources.id, sourceId));

    return source ?? null;
  }

  private async read(
    userId: Auth.VO.UserIdType,
    scope?: SQL,
  ): Promise<ReadonlyArray<Sources.Queries.SourceListItem>> {
    const now = this.deps.Clock.now();
    const statsSince = now.subtract(Sources.Services.SourceStatsWindow.DURATION).ms;
    const recentSince = now.subtract(Sources.Services.SourceCadence.WINDOW).ms;

    const sources = await db
      .select({
        id: Schema.sources.id,
        url: Schema.sources.url,
        title: Schema.sources.title,
        iconContentType: Schema.sourceIcons.contentType,
        revision: Schema.sources.revision,
        createdAt: Schema.sources.createdAt,
        total: sql<number>`count(case when ${Schema.articles.createdAt} >= ${statsSince} then 1 end)`,
        unread: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${statsSince}
            and ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.unread} then 1 end)
        `,
        read: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${statsSince}
            and ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.read} then 1 end)
        `,
        delivered: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${statsSince}
            and ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.delivered} then 1 end)
        `,
        recent: sql<number>`count(case when ${Schema.articles.createdAt} >= ${recentSince} then 1 end)`,
        assessed: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${statsSince}
            and ${Schema.articleClickbaits.articleId} is not null then 1 end)
        `,
        clickbait: sql<number>`
          count(case when ${Schema.articles.createdAt} >= ${statsSince}
            and ${Schema.articleClickbaits.clickbait} = 1 then 1 end)
        `,
        lastAddedAt: sql<tools.TimestampValueType | null>`max(${Schema.articles.createdAt})`,
        failure: {
          since: Schema.sourceCrawlFailures.failingSince,
          error: Schema.sourceCrawlFailures.lastError,
        },
      })
      .from(Schema.sources)
      .leftJoin(Schema.sourceCrawlFailures, eq(Schema.sourceCrawlFailures.sourceId, Schema.sources.id))
      .leftJoin(Schema.sourceIcons, eq(Schema.sourceIcons.sourceId, Schema.sources.id))
      .leftJoin(
        Schema.articles,
        and(
          eq(Schema.articles.sourceId, Schema.sources.id),
          eq(Schema.articles.userId, Schema.sources.userId),
        ),
      )
      .leftJoin(
        Schema.articleClickbaits,
        and(
          eq(Schema.articleClickbaits.articleId, Schema.articles.id),
          eq(Schema.articleClickbaits.userId, Schema.articles.userId),
        ),
      )
      .where(
        and(
          eq(Schema.sources.userId, userId),
          eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
          scope,
        ),
      )
      .groupBy(Schema.sources.id)
      .orderBy(desc(Schema.sources.createdAt));

    return sources.map((source) => {
      const quality = new Sources.Services.SourceQuality({
        total: tools.Int.nonNegative(source.total),
        unread: tools.Int.nonNegative(source.unread),
        read: tools.Int.nonNegative(source.read),
        delivered: tools.Int.nonNegative(source.delivered),
      });

      const clickbait = new Sources.Services.SourceClickbait({
        assessed: tools.Int.nonNegative(source.assessed),
        clickbait: tools.Int.nonNegative(source.clickbait),
      });

      return {
        id: source.id,
        url: Sources.Services.SourceUrlParts.from(source.url),
        title: source.title,
        iconUrl: source.iconContentType ? SourceIconPath.of(source.id) : null,
        revision: source.revision,
        createdAt: source.createdAt,
        quality: quality.view(),
        cadence: Sources.Services.SourceCadence.view(
          tools.Int.nonNegative(source.recent),
          source.lastAddedAt,
        ),
        clickbait: clickbait.view(),
        alarms: Sources.Services.SourceAlarms.from([
          new Sources.Services.SourceAlarmFailingRule(now, source.failure),
          new Sources.Services.SourceAlarmUnkeptRule(quality),
          new Sources.Services.SourceAlarmClickbaitHeavyRule(clickbait),
        ]),
        lastAddedAt: source.lastAddedAt,
      };
    });
  }
}
