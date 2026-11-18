import { eq } from "drizzle-orm";
import type * as Articles from "+articles";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleContentQueryDrizzle implements Articles.Queries.GetArticleContent {
  async execute(articleId: Articles.VO.ArticleIdType): Promise<Articles.Queries.ArticleContent | null> {
    const article = await db.query.articles.findFirst({
      columns: { userId: true, url: true, title: true, description: true },
      where: eq(Schema.articles.id, articleId),
    });

    return article ?? null;
  }
}

export const GetArticleContentQuery = new GetArticleContentQueryDrizzle();
