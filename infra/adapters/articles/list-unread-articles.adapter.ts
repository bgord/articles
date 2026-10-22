import type * as bg from "@bgord/bun";
import { and, desc, eq, gt, notExists } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ListUnreadArticlesQueryDrizzle implements Articles.Queries.ListUnreadArticles {
  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Articles.Queries.ArticleListResponse> {
    const since = new Newspapers.Services.NewspaperReservationWindow(this.deps.Clock.now()).start();

    const reserved = db
      .select({ articleId: Schema.newspaperArticles.articleId })
      .from(Schema.newspaperArticles)
      .innerJoin(Schema.newspapers, eq(Schema.newspapers.id, Schema.newspaperArticles.newspaperId))
      .where(
        and(
          eq(Schema.newspaperArticles.articleId, Schema.articles.id),
          eq(Schema.newspapers.status, Newspapers.VO.NewspaperStatusEnum.scheduled),
          gt(Schema.newspapers.createdAt, since.ms),
        ),
      );

    const articles = await db
      .select({
        id: Schema.articles.id,
        url: Schema.articles.url,
        title: Schema.articles.title,
        description: Schema.articles.description,
        source: Schema.articles.source,
        revision: Schema.articles.revision,
        createdAt: Schema.articles.createdAt,
      })
      .from(Schema.articles)
      .where(
        and(
          eq(Schema.articles.userId, userId),
          eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
          notExists(reserved),
        ),
      )
      .orderBy(desc(Schema.articles.createdAt));

    return { data: articles };
  }
}

export function createListUnreadArticlesQuery(deps: Dependencies): Articles.Queries.ListUnreadArticles {
  return new ListUnreadArticlesQueryDrizzle(deps);
}
