import { eq } from "drizzle-orm";
import type * as Articles from "+articles";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleOwnershipQueryDrizzle implements Articles.Queries.GetArticleOwnership {
  async execute(articleId: Articles.VO.ArticleIdType): Promise<Articles.Queries.ArticleOwnership | null> {
    const article = await db.query.articles.findFirst({
      columns: { status: true, userId: true },
      where: eq(Schema.articles.id, articleId),
    });

    return article ?? null;
  }
}

export const GetArticleOwnershipQuery = new GetArticleOwnershipQueryDrizzle();
