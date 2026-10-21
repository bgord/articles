import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleUrlForOwnerCountQueryDrizzle implements Articles.Queries.GetArticleUrlForOwnerCount {
  async execute(
    userId: Auth.VO.UserIdType,
    url: Articles.VO.ArticleUrlValueType,
    status?: Articles.VO.ArticleStatusEnum,
  ): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.articles,
      and(
        eq(Schema.articles.userId, userId),
        eq(Schema.articles.url, url),
        status ? eq(Schema.articles.status, status) : undefined,
      ),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetArticleUrlForOwnerCountQuery = new GetArticleUrlForOwnerCountQueryDrizzle();
