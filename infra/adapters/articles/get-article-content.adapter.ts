import { eq } from "drizzle-orm";
import * as Articles from "+articles";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleContentQueryDrizzle implements Articles.Queries.GetArticleContent {
  async execute(articleId: Articles.VO.ArticleIdType): Promise<Articles.Queries.ArticleContent | null> {
    const article = await db.query.articles.findFirst({
      columns: { userId: true, url: true, title: true, description: true, sourceId: true },
      where: eq(Schema.articles.id, articleId),
    });

    if (!article) return null;

    const { sourceId, ...content } = article;

    return {
      ...content,
      source: sourceId
        ? { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId }
        : { type: Articles.VO.ArticleSourceTypeEnum.web },
    };
  }
}

export const GetArticleContentQuery = new GetArticleContentQueryDrizzle();
