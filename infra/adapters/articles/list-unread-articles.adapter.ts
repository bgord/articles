import { and, desc, eq } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListUnreadArticlesQueryDrizzle implements Articles.Queries.ListUnreadArticles {
  async execute(userId: Auth.VO.UserIdType): Promise<Articles.Queries.ArticleListResponse> {
    const articles = await db.query.articles.findMany({
      columns: {
        id: true,
        url: true,
        title: true,
        description: true,
        source: true,
        revision: true,
        createdAt: true,
      },
      where: and(
        eq(Schema.articles.userId, userId),
        eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
      ),
      orderBy: desc(Schema.articles.createdAt),
    });

    return { data: articles };
  }
}

export const ListUnreadArticlesQuery = new ListUnreadArticlesQueryDrizzle();
