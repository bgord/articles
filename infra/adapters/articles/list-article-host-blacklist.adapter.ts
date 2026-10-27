import { desc, eq } from "drizzle-orm";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleHostBlacklistQueryDrizzle implements Articles.Queries.ListArticleHostBlacklist {
  async execute(userId: Auth.VO.UserIdType): Promise<Articles.Queries.ArticleHostBlacklistResponse> {
    const data = await db
      .select({ host: Schema.hostBlacklist.host, createdAt: Schema.hostBlacklist.createdAt })
      .from(Schema.hostBlacklist)
      .where(eq(Schema.hostBlacklist.userId, userId))
      .orderBy(desc(Schema.hostBlacklist.createdAt));

    return { data };
  }
}

export const ListArticleHostBlacklistQuery = new ListArticleHostBlacklistQueryDrizzle();
