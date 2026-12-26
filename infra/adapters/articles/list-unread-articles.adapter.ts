import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, isNull, lte, or, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { type ArticleListSource, ArticleListSourceMapper } from "./article-list-source.mapper";

type Dependencies = {
  Clock: bg.ClockPort;
  SourceAddAvailabilityReaderOHQ: Sources.OHQ.SourceAddAvailabilityReaderOHQ;
};

class ListUnreadArticlesQueryDrizzle implements Articles.Queries.ListUnreadArticles<ArticleListSource> {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    config: Articles.Queries.ArticleUnreadPageConfig,
  ): Promise<Articles.Queries.ArticleListResponse<ArticleListSource>> {
    const since = new Newspapers.Services.NewspaperReservationWindow(this.deps.Clock.now()).start();

    const where = and(
      eq(Schema.articles.userId, userId),
      eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
      or(isNull(Schema.articles.reservedAt), lte(Schema.articles.reservedAt, since.ms)),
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
        revision: true,
        createdAt: true,
      },
      with: { rssSource: ArticleListSourceMapper.RSS_SOURCE },
      where: and(
        where,
        config.cursor
          ? sql`(${Schema.articles.createdAt}, ${Schema.articles.id})
              < (${config.cursor.createdAt}, ${config.cursor.id})`
          : undefined,
      ),
      orderBy: [desc(Schema.articles.createdAt), desc(Schema.articles.id)],
      limit: bg.Page.take(config.limit),
    });

    const count = await db.$count(Schema.articles, where);

    const sourceAdd = await this.deps.SourceAddAvailabilityReaderOHQ.read(
      userId,
      articles.map((article) => Articles.VO.ArticleUrl.fromValue(article.url).host()),
    );

    const entries = articles.map(
      ({ rssSource, commentsUrl, ...article }): Articles.Queries.ArticleUnreadListItem<ArticleListSource> => {
        const url = Articles.VO.ArticleUrl.fromValue(article.url);

        return {
          ...article,
          url: url.parts(),
          open: Articles.Services.ArticleOpenUrls.for(url, commentsUrl),
          source: ArticleListSourceMapper.from(rssSource),
          actions: {
            sourceAdd: sourceAdd.for(url.host()),
            newspaperAdd: bg.ActionState.of(
              Newspapers.Invariants.NewspaperArticleKindIsSupported.passes({ kind: article.kind }),
            ),
          },
        };
      },
    );

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ createdAt: entry.createdAt, id: entry.id })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export function createListUnreadArticlesQuery(
  deps: Dependencies,
): Articles.Queries.ListUnreadArticles<ArticleListSource> {
  return new ListUnreadArticlesQueryDrizzle(deps);
}
