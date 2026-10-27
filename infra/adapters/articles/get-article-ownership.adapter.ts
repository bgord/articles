import { eq } from "drizzle-orm";
import * as Articles from "+articles";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleOwnershipQueryDrizzle implements Articles.Queries.GetArticleOwnership {
  async execute(articleId: Articles.VO.ArticleIdType): Promise<Articles.Queries.ArticleOwnership | null> {
    const article = await db.query.articles.findFirst({
      columns: { status: true, url: true, userId: true },
      where: eq(Schema.articles.id, articleId),
    });

    if (!article) return null;

    return {
      status: article.status,
      kind: Articles.Services.ArticleKind.from(Articles.VO.ArticleUrl.fromValue(article.url)),
      userId: article.userId,
    };
  }
}

export const GetArticleOwnershipQuery = new GetArticleOwnershipQueryDrizzle();
