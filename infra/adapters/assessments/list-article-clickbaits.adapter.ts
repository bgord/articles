// cSpell:ignore clickbaits
import { and, eq, inArray } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Assessments from "+assessments";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleClickbaitsQueryDrizzle implements Assessments.Queries.ListArticleClickbaits {
  async execute(
    userId: Auth.VO.UserIdType,
    articleIds: ReadonlyArray<Articles.VO.ArticleIdType>,
  ): Promise<ReadonlyMap<Articles.VO.ArticleIdType, boolean>> {
    const rows = await db
      .select({
        articleId: Schema.articleClickbaits.articleId,
        clickbait: Schema.articleClickbaits.clickbait,
      })
      .from(Schema.articleClickbaits)
      .where(
        and(
          eq(Schema.articleClickbaits.userId, userId),
          inArray(Schema.articleClickbaits.articleId, articleIds),
        ),
      );

    return new Map(rows.map((row) => [row.articleId, row.clickbait]));
  }
}

export const ListArticleClickbaitsQuery = new ListArticleClickbaitsQueryDrizzle();
