import { eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleTitleBlacklistQueryDrizzle implements Articles.Queries.ListArticleTitleBlacklist {
  async execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<Articles.VO.ArticleTitleTokenType>> {
    const rows = await db
      .select({ token: Schema.titleBlacklist.token })
      .from(Schema.titleBlacklist)
      .where(eq(Schema.titleBlacklist.userId, userId));

    return rows.map((row) => row.token);
  }
}

export const ListArticleTitleBlacklistQuery = new ListArticleTitleBlacklistQueryDrizzle();
