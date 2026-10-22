import { and, eq, inArray } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListInterestTrainingSamplesQueryDrizzle implements Assessments.Queries.ListInterestTrainingSamples {
  async execute(
    userId: Auth.VO.UserIdType,
  ): Promise<ReadonlyArray<Assessments.Queries.InterestTrainingArticle>> {
    const rows = await db
      .select({
        articleId: Schema.articles.id,
        userId: Schema.articles.userId,
        url: Schema.articles.url,
        title: Schema.articles.title,
        description: Schema.articles.description,
        status: Schema.articles.status,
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

    return rows.map(({ firstOpenedAt, ...article }) => ({ ...article, opened: firstOpenedAt !== null }));
  }
}

export const ListInterestTrainingSamplesQuery = new ListInterestTrainingSamplesQueryDrizzle();
