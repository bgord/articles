import { and, eq, inArray } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Assessments from "+assessments";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleInterestsQueryDrizzle implements Assessments.Queries.ListArticleInterests {
  async execute(
    userId: Auth.VO.UserIdType,
    articleIds: ReadonlyArray<Articles.VO.ArticleIdType>,
  ): Promise<ReadonlyMap<Articles.VO.ArticleIdType, Assessments.VO.ProbabilityType>> {
    const rows = await db
      .select({
        articleId: Schema.articleInterests.articleId,
        probability: Schema.articleInterests.probability,
      })
      .from(Schema.articleInterests)
      .where(
        and(
          eq(Schema.articleInterests.userId, userId),
          inArray(Schema.articleInterests.articleId, articleIds),
        ),
      );

    return new Map(rows.map((row) => [row.articleId, row.probability]));
  }
}

export const ListArticleInterestsQuery = new ListArticleInterestsQueryDrizzle();
