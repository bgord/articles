import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, gt, isNull, ne, notExists, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ListUnreadArticlesQueryDrizzle implements Articles.Queries.ListUnreadArticles {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    config: Articles.Queries.ArticleUnreadPageConfig,
  ): Promise<Articles.Queries.ArticleListResponse> {
    const since = new Newspapers.Services.NewspaperReservationWindow(this.deps.Clock.now()).start();

    const where = and(
      eq(Schema.articles.userId, userId),
      eq(Schema.articles.status, Articles.VO.ArticleStatusEnum.unread),
      notExists(
        db
          .select({ articleId: Schema.newspaperArticles.articleId })
          .from(Schema.newspaperArticles)
          .innerJoin(Schema.newspapers, eq(Schema.newspapers.id, Schema.newspaperArticles.newspaperId))
          .where(
            and(
              eq(Schema.newspaperArticles.articleId, Schema.articles.id),
              eq(Schema.newspapers.status, Newspapers.VO.NewspaperStatusEnum.scheduled),
              gt(Schema.newspapers.createdAt, since.ms),
            ),
          ),
      ),
    );

    const articles = await db.query.articles.findMany({
      columns: {
        id: true,
        url: true,
        commentsUrl: true,
        title: true,
        description: true,
        readingTime: true,
        revision: true,
        createdAt: true,
      },
      with: { rssSource: { columns: { id: true, url: true, status: true } } },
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

    const entries = articles.map(({ rssSource, ...article }): Articles.Queries.ArticleUnreadListItem => {
      const source: Articles.Queries.ArticleListSource = rssSource
        ? {
            type: Articles.VO.ArticleSourceTypeEnum.rss,
            sourceId: rssSource.id,
            url: Sources.Services.SourceUrlParts.from(rssSource.url),
            status: rssSource.status,
          }
        : { type: Articles.VO.ArticleSourceTypeEnum.web };
      const { origin, host } = new URL(article.url);
      const url = Articles.VO.ArticleUrl.fromValue(article.url);

      return {
        ...article,
        url: { full: url.get(), host: url.host(), path: url.path() },
        kind: Articles.Services.ArticleKind.from(url),
        homepage: { url: origin, host },
        source,
        actions: {
          sourceAdd: new Sources.Services.SourceAddAvailability({
            url: article.url,
            sourceUrls,
            hostsWithoutFeed,
          }).calculate(),
        },
      };
    });

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ createdAt: entry.createdAt, id: entry.id })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export function createListUnreadArticlesQuery(deps: Dependencies): Articles.Queries.ListUnreadArticles {
  return new ListUnreadArticlesQueryDrizzle(deps);
}
