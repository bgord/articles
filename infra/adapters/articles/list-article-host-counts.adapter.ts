import * as tools from "@bgord/tools";
import { eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleHostCountsQueryDrizzle implements Articles.Queries.ListArticleHostCounts {
  async execute(userId: Auth.VO.UserIdType): Promise<Array<Articles.Queries.ArticleHostCounts>> {
    const rows = await db
      .select({
        sourceId: Schema.articles.sourceId,
        host: Schema.articles.host,
        total: sql<number>`count(*)`,
        unread: sql<number>`count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.unread} then 1 end)`,
        read: sql<number>`count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.read} then 1 end)`,
      })
      .from(Schema.articles)
      .where(eq(Schema.articles.userId, userId))
      .groupBy(Schema.articles.sourceId, Schema.articles.host);

    return rows.map((row) => ({
      sourceId: row.sourceId,
      host: row.host,
      total: tools.Int.nonNegative(row.total),
      unread: tools.Int.nonNegative(row.unread),
      read: tools.Int.nonNegative(row.read),
    }));
  }
}

export const ListArticleHostCountsQuery = new ListArticleHostCountsQueryDrizzle();
