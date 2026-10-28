import * as tools from "@bgord/tools";
import { eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetFavoriteArticleCountQueryDrizzle implements Articles.Queries.GetFavoriteArticleCount {
  async execute(userId: Auth.VO.UserIdType): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(Schema.articleFavorites, eq(Schema.articleFavorites.userId, userId));

    return tools.Int.nonNegative(count);
  }
}

export const GetFavoriteArticleCountQuery = new GetFavoriteArticleCountQueryDrizzle();
