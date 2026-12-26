import { and, eq, inArray } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { ArticleSourceMapper } from "../articles/article-source.mapper";

class ListInterestTrainingArticlesQueryDrizzle implements Assessments.Queries.ListInterestTrainingArticles {
  async execute(
    userId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Assessments.Queries.InterestTrainingArticle>> {
    const rows = await db
      .select({
        url: Schema.articles.url,
        title: Schema.articles.title,
        description: Schema.articles.description,
        status: Schema.articles.status,
        sourceId: Schema.articles.sourceId,
        addedAt: Schema.articles.createdAt,
        decidedAt: Schema.articles.updatedAt,
        firstOpenedAt: Schema.articleOpens.firstOpenedAt,
      })
      .from(Schema.articles)
      .leftJoin(Schema.articleOpens, eq(Schema.articleOpens.articleId, Schema.articles.id))
      .where(
        and(
          eq(Schema.articles.userId, userId),
          inArray(Schema.articles.status, Articles.VO.ArticleArchiveStatusOptions),
        ),
      );

    return rows.map(({ firstOpenedAt, sourceId, ...article }) => ({
      ...article,
      source: ArticleSourceMapper.from(sourceId),
      opened: firstOpenedAt !== null,
    }));
  }
}

export const ListInterestTrainingArticlesQuery = new ListInterestTrainingArticlesQueryDrizzle();
