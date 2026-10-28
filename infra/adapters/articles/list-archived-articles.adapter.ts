import * as bg from "@bgord/bun";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { type ArticleListSource, ArticleListSourceMapper } from "./article-list-source.mapper";

class ListArchivedArticlesQueryDrizzle implements Articles.Queries.ListArchivedArticles<ArticleListSource> {
  async execute(
    userId: Auth.VO.UserIdType,
    config: Articles.Queries.ArticleArchivePageConfig,
  ): Promise<Articles.Queries.ArticleArchiveResponse<ArticleListSource>> {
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

    const entries = articles.map(
      ({ rssSource, ...article }): Articles.Queries.ArticleArchiveItem<ArticleListSource> => {
        const url = Articles.VO.ArticleUrl.fromValue(article.url);

        return {
          ...article,
          url: url.parts(),
          kind: Articles.Services.ArticleKind.from(url),
          source: ArticleListSourceMapper.from(rssSource),
          actions: new Articles.Services.ArticleListArchiveActions({ status: article.status }).calculate(),
        };
      },
    );

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ updatedAt: entry.updatedAt, id: entry.id })),
    };
  }
}

export const ListArchivedArticlesQuery = new ListArchivedArticlesQueryDrizzle();
