import { desc, eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleTitleBlacklistQueryDrizzle implements Articles.Queries.ListArticleTitleBlacklist {
  async execute(userId: Auth.VO.UserIdType): Promise<Articles.Queries.ArticleTitleBlacklistResponse> {
    const data = await db
      .select({ token: Schema.titleBlacklist.token, createdAt: Schema.titleBlacklist.createdAt })
      .from(Schema.titleBlacklist)
      .where(eq(Schema.titleBlacklist.userId, userId))
      .orderBy(desc(Schema.titleBlacklist.createdAt));

    return { data };
  }
}

export const ListArticleTitleBlacklistQuery = new ListArticleTitleBlacklistQueryDrizzle();
