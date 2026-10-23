import * as tools from "@bgord/tools";
import { and, eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type SourceRow = Pick<typeof Schema.sources.$inferSelect, "id" | "url" | "revision" | "createdAt"> & {
  total: number;
  unread: number;
  read: number;
  delivered: number;
  recent: number;
  lastAddedAt: tools.TimestampValueType | null;
};

export function selectSourceRows(now: tools.Timestamp) {
  const qualitySince = now.subtract(Sources.Services.SourceQuality.WINDOW).ms;
  const recentSince = now.subtract(Sources.VO.SourceRecentWindow).ms;

  return db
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
    })
    .from(Schema.sources)
    .leftJoin(
      Schema.articles,
      and(eq(Schema.articles.sourceId, Schema.sources.id), eq(Schema.articles.userId, Schema.sources.userId)),
    );
}

export function toSourceQuality(source: SourceRow): Sources.Services.SourceQuality {
  return new Sources.Services.SourceQuality({
    total: tools.Int.nonNegative(source.total),
    unread: tools.Int.nonNegative(source.unread),
    read: tools.Int.nonNegative(source.read),
    delivered: tools.Int.nonNegative(source.delivered),
  });
}

export function toSourceListItem(source: SourceRow): Sources.Queries.SourceListItem {
  const quality = toSourceQuality(source);
  const recent = tools.Int.nonNegative(source.recent);

  return {
    id: source.id,
    url: Sources.Services.SourceUrlParts.from(source.url),
    revision: source.revision,
    createdAt: source.createdAt,
    quality: quality.value(),
    cadence: {
      value: Sources.Services.SourceCadence.from(recent, source.lastAddedAt),
      recent,
      window: Sources.VO.SourceRecentWindow.days,
    },
    alarms: { quality: quality.isAlarming() },
    lastAddedAt: source.lastAddedAt,
  };
}
