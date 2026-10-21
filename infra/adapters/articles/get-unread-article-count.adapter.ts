import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetUnreadArticleCountQueryDrizzle implements Articles.Queries.GetUnreadArticleCount {
  async execute(userId: Auth.VO.UserIdType): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.articles,
      and(
        eq(Schema.articles.userId, userId),
        eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
      ),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetUnreadArticleCountQuery = new GetUnreadArticleCountQueryDrizzle();
