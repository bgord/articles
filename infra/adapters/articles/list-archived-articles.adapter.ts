import { and, desc, eq, inArray, lt, or, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArchivedArticlesQueryDrizzle implements Articles.Queries.ListArchivedArticles {
  async execute(
    userId: Auth.VO.UserIdType,
    config: Articles.Queries.ArticleArchivePageConfig,
  ): Promise<Articles.Queries.ArticleArchiveResponse> {
    const statuses = config.status ? [config.status] : Articles.VO.ArticleArchiveStatusOptions;

    const pattern = config.search ? `%${config.search.replace(/[\\%_]/g, "\\$&")}%` : undefined;

    const search = pattern
      ? or(
          sql`${Schema.articles.title} like ${pattern} escape '\\'`,
          sql`${Schema.articles.url} like ${pattern} escape '\\'`,
        )
      : undefined;

    const before = config.before
      ? or(
          lt(Schema.articles.updatedAt, config.before.updatedAt),
          and(
            eq(Schema.articles.updatedAt, config.before.updatedAt),
            lt(Schema.articles.id, config.before.id),
          ),
        )
      : undefined;

    const articles = await db
      .select({
        id: Schema.articles.id,
        url: Schema.articles.url,
        title: Schema.articles.title,
        description: Schema.articles.description,
        source: Schema.articles.source,
        status: Schema.articles.status,
        revision: Schema.articles.revision,
        createdAt: Schema.articles.createdAt,
        updatedAt: Schema.articles.updatedAt,
      })
      .from(Schema.articles)
      .where(
        and(eq(Schema.articles.userId, userId), inArray(Schema.articles.status, statuses), search, before),
      )
      .orderBy(desc(Schema.articles.updatedAt), desc(Schema.articles.id))
      .limit(config.limit + 1);

    const entries = articles.slice(0, config.limit);
    const last = entries.at(-1);
    const next = articles.length > config.limit && last ? { updatedAt: last.updatedAt, id: last.id } : null;

    return { data: { entries, next } };
  }
}

export const ListArchivedArticlesQuery = new ListArchivedArticlesQueryDrizzle();
