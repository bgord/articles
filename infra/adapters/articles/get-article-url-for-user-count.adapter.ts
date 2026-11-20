import * as tools from "@bgord/tools";
import { and, eq, inArray } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleUrlForUserCountQueryDrizzle implements Articles.Queries.GetArticleUrlForUserCount {
  async execute(
    userId: Auth.VO.UserIdType,
    urls: Array<Articles.VO.ArticleUrlValueType>,
    status?: Articles.VO.ArticleStatusEnum,
  ): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.articles,
      and(
        eq(Schema.articles.userId, userId),
        inArray(Schema.articles.url, urls),
        status ? eq(Schema.articles.status, status) : undefined,
      ),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetArticleUrlForUserCountQuery = new GetArticleUrlForUserCountQueryDrizzle();
