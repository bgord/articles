import { eq } from "drizzle-orm";
import type * as Articles from "+articles";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleFactsQueryDrizzle implements Articles.Queries.GetArticleFacts {
  async execute(articleId: Articles.VO.ArticleIdType): Promise<Articles.Queries.ArticleFacts | null> {
    const [article] = await db
      .select({
        status: Schema.articles.status,
        kind: Schema.articles.kind,
        userId: Schema.articles.userId,
        favoriteArticleId: Schema.articleFavorites.articleId,
      })
      .from(Schema.articles)
      .leftJoin(Schema.articleFavorites, eq(Schema.articleFavorites.articleId, Schema.articles.id))
      .where(eq(Schema.articles.id, articleId))
      .limit(1);

    if (!article) return null;

    return {
      status: article.status,
      kind: article.kind,
      userId: article.userId,
      favorite: article.favoriteArticleId !== null,
    };
  }
}

export const GetArticleFactsQuery = new GetArticleFactsQueryDrizzle();
