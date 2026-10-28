import { eq } from "drizzle-orm";
import * as Articles from "+articles";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleOwnershipQueryDrizzle implements Articles.Queries.GetArticleOwnership {
  async execute(articleId: Articles.VO.ArticleIdType): Promise<Articles.Queries.ArticleOwnership | null> {
    const [article] = await db
      .select({
        status: Schema.articles.status,
        url: Schema.articles.url,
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
      kind: Articles.Services.ArticleKind.from(Articles.VO.ArticleUrl.fromValue(article.url)),
      userId: article.userId,
      favorite: article.favoriteArticleId !== null,
    };
  }
}

export const GetArticleOwnershipQuery = new GetArticleOwnershipQueryDrizzle();
