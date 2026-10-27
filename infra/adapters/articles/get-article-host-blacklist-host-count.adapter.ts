import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleHostBlacklistHostCountQueryDrizzle
  implements Articles.Queries.GetArticleHostBlacklistHostCount
{
  async execute(
    userId: Auth.VO.UserIdType,
    host: Articles.VO.ArticleHostType,
  ): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.hostBlacklist,
      and(eq(Schema.hostBlacklist.userId, userId), eq(Schema.hostBlacklist.host, host)),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetArticleHostBlacklistHostCountQuery = new GetArticleHostBlacklistHostCountQueryDrizzle();
