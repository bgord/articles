import { and, desc, eq, inArray, lt, or, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { toArticleListSource } from "./article-list-source";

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
      where: and(
        eq(Schema.articles.userId, userId),
        inArray(Schema.articles.status, statuses),
        pattern
          ? or(
              sql`${Schema.articles.title} like ${pattern} escape '\\'`,
              sql`${Schema.articles.url} like ${pattern} escape '\\'`,
            )
          : undefined,
        config.before
          ? or(
              lt(Schema.articles.updatedAt, config.before.updatedAt),
              and(
                eq(Schema.articles.updatedAt, config.before.updatedAt),
                lt(Schema.articles.id, config.before.id),
              ),
            )
          : undefined,
      ),
      orderBy: [desc(Schema.articles.updatedAt), desc(Schema.articles.id)],
      limit: config.limit + 1,
    });

    const page = articles.slice(0, config.limit);
    const last = page.at(-1);

    return {
      data: {
        entries: page.map(({ rssSource, ...article }) => ({
          ...article,
          source: toArticleListSource(rssSource),
        })),
        next: articles.length > config.limit && last ? { updatedAt: last.updatedAt, id: last.id } : null,
      },
    };
  }
}

export const ListArchivedArticlesQuery = new ListArchivedArticlesQueryDrizzle();
