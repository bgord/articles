import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetArticleTitleBlacklistTokenCountQueryDrizzle
  implements Articles.Queries.GetArticleTitleBlacklistTokenCount
{
  async execute(
    userId: Auth.VO.UserIdType,
    token: Articles.VO.ArticleTitleTokenType,
  ): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.titleBlacklist,
      and(eq(Schema.titleBlacklist.userId, userId), eq(Schema.titleBlacklist.token, token)),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetArticleTitleBlacklistTokenCountQuery = new GetArticleTitleBlacklistTokenCountQueryDrizzle();
