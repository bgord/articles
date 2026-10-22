import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceArticlesQueryDrizzle implements Sources.Queries.ListSourceArticles {
  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
  ): Promise<Sources.Queries.SourceArticleListResponse> {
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

    return { data: articles };
  }
}

export const ListSourceArticlesQuery = new ListSourceArticlesQueryDrizzle();
