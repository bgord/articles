import { and, eq, inArray, lt, or, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";

class ListArchivedArticlesQueryDrizzle implements Articles.Queries.ListArchivedArticles {
  async execute(
    userId: Auth.VO.UserIdType,
    config: Articles.Queries.ArticleArchivePageConfig,
  ): Promise<Articles.Queries.ArticleArchiveResponse> {
    const statuses = config.status ? [config.status] : Articles.VO.ArticleArchiveStatusOptions;

    const pattern = config.search ? `%${config.search.replace(/[\\%_]/g, "\\$&")}%` : undefined;

    const articles = await db.query.articles.findMany({
      columns: {
        id: true,
        url: true,
        title: true,
        description: true,
        status: true,
        revision: true,
        createdAt: true,
        updatedAt: true,
      },
      with: { rssSource: { columns: { id: true, url: true } } },
      where: (articles) =>
        and(
          eq(articles.userId, userId),
          inArray(articles.status, statuses),
          pattern
            ? or(
                sql`${articles.title} like ${pattern} escape '\\'`,
                sql`${articles.url} like ${pattern} escape '\\'`,
              )
            : undefined,
          config.before
            ? or(
                lt(articles.updatedAt, config.before.updatedAt),
                and(eq(articles.updatedAt, config.before.updatedAt), lt(articles.id, config.before.id)),
              )
            : undefined,
        ),
      orderBy: (articles, { desc }) => [desc(articles.updatedAt), desc(articles.id)],
      limit: config.limit + 1,
    });

    const entries = articles
      .slice(0, config.limit)
      .map(({ rssSource, ...article }): Articles.Queries.ArticleArchiveItem => ({
        ...article,
        source: rssSource
          ? { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId: rssSource.id, url: rssSource.url }
          : { type: Articles.VO.ArticleSourceTypeEnum.web },
      }));
    const last = entries.at(-1);
    const next = articles.length > config.limit && last ? { updatedAt: last.updatedAt, id: last.id } : null;

    return { data: { entries, next } };
  }
}

export const ListArchivedArticlesQuery = new ListArchivedArticlesQueryDrizzle();
