import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, isNull, lte, ne, or, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { type ArticleListSource, ArticleListSourceMapper } from "./article-list-source.mapper";

type Dependencies = { Clock: bg.ClockPort };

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
        updatedAt: true,
      },
      with: { rssSource: ArticleListSourceMapper.RSS_SOURCE },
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

    const sources = await db
      .select({ url: Schema.sources.url })
      .from(Schema.sources)
      .where(
        and(
          eq(Schema.sources.userId, userId),
          ne(Schema.sources.status, Sources.VO.SourceStatusEnum.removed),
        ),
      );
    const sourceUrls = sources.map((source) => source.url);

    const probes = await db
      .select({ host: Schema.sourceFeedProbes.host })
      .from(Schema.sourceFeedProbes)
      .where(isNull(Schema.sourceFeedProbes.feedUrl));
    const hostsWithoutFeed = probes.map((probe) => probe.host);

    const entries = articles.map(
      ({ rssSource, commentsUrl, ...article }): Articles.Queries.ArticleUnreadListItem<ArticleListSource> => {
        const url = Articles.VO.ArticleUrl.fromValue(article.url);

        return {
          ...article,
          url: url.parts(),
          open: {
            article: Articles.Services.ArticleUrlMirror.for(url),
            homepage: new URL(article.url).origin,
            comments: commentsUrl,
          },
          source: ArticleListSourceMapper.from(rssSource),
          actions: {
            sourceAdd: new Sources.Services.SourceAddAvailability({
              host: url.host(),
              sourceUrls,
              hostsWithoutFeed,
            }).calculate(),
            newspaperAdd: bg.ActionState.of(
              Newspapers.Invariants.NewspaperArticleKindIsSupported.passes({ kind: article.kind }),
            ),
          },
        };
      },
    );

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ updatedAt: entry.updatedAt, id: entry.id })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export function createListUnreadArticlesQuery(
  deps: Dependencies,
): Articles.Queries.ListUnreadArticles<ArticleListSource> {
  return new ListUnreadArticlesQueryDrizzle(deps);
}
