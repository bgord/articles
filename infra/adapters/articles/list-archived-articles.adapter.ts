import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, exists, inArray, sql } from "drizzle-orm";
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

    const where = and(
      eq(Schema.articles.userId, userId),
      inArray(Schema.articles.status, statuses),
      config.favorite
        ? exists(
            db
              .select({ articleId: Schema.articleFavorites.articleId })
              .from(Schema.articleFavorites)
              .where(eq(Schema.articleFavorites.articleId, Schema.articles.id)),
          )
        : undefined,
      config.search
        ? sql`instr(
            lower(concat_ws(' ', ${Schema.articles.title}, ${Schema.articles.url}, ${Schema.articles.description})),
            lower(${config.search})
          ) > 0`
        : undefined,
    );

    const articles = await db.query.articles.findMany({
      columns: {
        id: true,
        url: true,
        commentsUrl: true,
        title: true,
        description: true,
        readingTime: true,
        kind: true,
        status: true,
        revision: true,
        createdAt: true,
        updatedAt: true,
      },
      with: {
        rssSource: ArticleListSourceMapper.RSS_SOURCE,
        favorite: { columns: { articleId: true } },
      },
      where: and(
        where,
        config.cursor
          ? sql`(${Schema.articles.updatedAt}, ${Schema.articles.id})
              < (${config.cursor.updatedAt}, ${config.cursor.id})`
          : undefined,
      ),
      orderBy: [desc(Schema.articles.updatedAt), desc(Schema.articles.id)],
      limit: bg.Page.take(config.limit),
    });

    const count = await db.$count(Schema.articles, where);

    const unread = await db
      .select({ url: Schema.articles.url })
      .from(Schema.articles)
      .where(
        and(
          eq(Schema.articles.userId, userId),
          eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
          inArray(
            Schema.articles.url,
            articles.flatMap((article) => Articles.VO.ArticleUrl.fromValue(article.url).equivalents()),
          ),
        ),
      );

    const entries = articles.map(
      ({
        rssSource,
        favorite,
        commentsUrl,
        ...article
      }): Articles.Queries.ArticleArchiveItem<ArticleListSource> => {
        const url = Articles.VO.ArticleUrl.fromValue(article.url);
        const equivalents = url.equivalents();
        const facts = {
          status: article.status,
          unreadUrlCount: tools.Int.nonNegative(
            unread.filter((entry) => equivalents.includes(entry.url)).length,
          ),
        };

        return {
          ...article,
          url: url.parts(),
          open: Articles.Services.ArticleOpenUrls.for(url, commentsUrl),
          source: ArticleListSourceMapper.from(rssSource),
          favorite: favorite !== null,
          searchReveal: Articles.Services.ArticleArchiveSearchReveal.from(
            { title: article.title, description: article.description, url },
            config.search,
          ),
          actions: new Articles.Services.ArticleListArchiveActions(facts).calculate(),
        };
      },
    );

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ updatedAt: entry.updatedAt, id: entry.id })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export const ListArchivedArticlesQuery = new ListArchivedArticlesQueryDrizzle();
