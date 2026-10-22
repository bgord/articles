import type * as bg from "@bgord/bun";
import { and, eq, gt } from "drizzle-orm";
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

    const articles = await db.query.articles.findMany({
      columns: { id: true, url: true, title: true, description: true, revision: true, createdAt: true },
      with: { rssSource: { columns: { id: true, url: true } } },
      where: (articles, { notExists }) =>
        and(
          eq(articles.userId, userId),
          eq(articles.status, Articles.VO.ArticleStatusEnum.unread),
          notExists(
            db
              .select({ articleId: Schema.newspaperArticles.articleId })
              .from(Schema.newspaperArticles)
              .innerJoin(Schema.newspapers, eq(Schema.newspapers.id, Schema.newspaperArticles.newspaperId))
              .where(
                and(
                  eq(Schema.newspaperArticles.articleId, articles.id),
                  eq(Schema.newspapers.status, Newspapers.VO.NewspaperStatusEnum.scheduled),
                  gt(Schema.newspapers.createdAt, since.ms),
                ),
              ),
          ),
        ),
      orderBy: (articles, { desc }) => desc(articles.createdAt),
    });

    return {
      data: articles.map(({ rssSource, ...article }) => ({
        ...article,
        source: rssSource
          ? { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId: rssSource.id, url: rssSource.url }
          : { type: Articles.VO.ArticleSourceTypeEnum.web },
      })),
    };
  }
}

export function createListUnreadArticlesQuery(deps: Dependencies): Articles.Queries.ListUnreadArticles {
  return new ListUnreadArticlesQueryDrizzle(deps);
}
