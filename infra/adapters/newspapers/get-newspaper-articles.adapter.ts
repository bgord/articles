import { asc, inArray } from "drizzle-orm";
import type * as Newspapers from "+newspapers";
import type * as ArticlesVO from "+articles/value-objects";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetNewspaperArticlesQueryDrizzle implements Newspapers.Queries.GetNewspaperArticles {
  async execute(
    articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>,
  ): Promise<ReadonlyArray<Newspapers.Queries.NewspaperToSendArticle>> {
    return db
      .select({
        articleId: Schema.articles.id,
        url: Schema.articles.url,
        readingTime: Schema.articles.readingTime,
      })
      .from(Schema.articles)
      .where(inArray(Schema.articles.id, [...articleIds]))
      .orderBy(asc(Schema.articles.createdAt));
  }
}

export const GetNewspaperArticlesQuery = new GetNewspaperArticlesQueryDrizzle();
