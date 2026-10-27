import * as bg from "@bgord/bun";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArchivedArticlesQueryDrizzle implements Articles.Queries.ListArchivedArticles {
  async execute(
    userId: Auth.VO.UserIdType,
    config: Articles.Queries.ArticleArchivePageConfig,
  ): Promise<Articles.Queries.ArticleArchiveResponse> {
    const statuses = config.status ? [config.status] : Articles.VO.ArticleArchiveStatusOptions;

    const articles = await db.query.articles.findMany({
      columns: {
        id: true,
        url: true,
        commentsUrl: true,
        title: true,
        description: true,
        readingTime: true,
        status: true,
        revision: true,
        createdAt: true,
        updatedAt: true,
      },
      with: { rssSource: { columns: { id: true, url: true, status: true } } },
      where: and(
        eq(Schema.articles.userId, userId),
        inArray(Schema.articles.status, statuses),
        config.search
          ? sql`instr(
              lower(concat_ws(' ', ${Schema.articles.title}, ${Schema.articles.url}, ${Schema.articles.description})),
              lower(${config.search})
            ) > 0`
          : undefined,
        config.cursor
          ? sql`(${Schema.articles.updatedAt}, ${Schema.articles.id})
              < (${config.cursor.updatedAt}, ${config.cursor.id})`
          : undefined,
      ),
      orderBy: [desc(Schema.articles.updatedAt), desc(Schema.articles.id)],
      limit: bg.Page.take(config.limit),
    });

    const entries = articles.map(({ rssSource, ...article }): Articles.Queries.ArticleArchiveItem => {
      const url = Articles.VO.ArticleUrl.fromValue(article.url);

      return {
        ...article,
        url: { full: url.get(), host: url.host(), path: url.path() },
        kind: Articles.Services.ArticleKind.from(url),
        source: rssSource
          ? {
              type: Articles.VO.ArticleSourceTypeEnum.rss,
              sourceId: rssSource.id,
              url: Sources.Services.SourceUrlParts.from(rssSource.url),
              status: rssSource.status,
            }
          : { type: Articles.VO.ArticleSourceTypeEnum.web },
        actions: new Articles.Services.ArticleListArchiveActions({ status: article.status }).calculate(),
      };
    });

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ updatedAt: entry.updatedAt, id: entry.id })),
    };
  }
}

export const ListArchivedArticlesQuery = new ListArchivedArticlesQueryDrizzle();
