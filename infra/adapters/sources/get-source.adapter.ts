import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import {
  type ArticleListSource,
  ArticleListSourceMapper,
} from "+infra/adapters/articles/article-list-source.mapper";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import type { SourceListItemsReader } from "./source-list-items.reader";

type Dependencies = { SourceListItems: SourceListItemsReader };

class GetSourceQueryDrizzle implements Sources.Queries.GetSource<ArticleListSource> {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
    config: Sources.Queries.SourceArticlePageConfig,
  ): Promise<Sources.Queries.SourceGetResponse<ArticleListSource> | null> {
    const source = await this.deps.SourceListItems.find(userId, sourceId);

    if (!source) return null;

    const where = and(eq(Schema.articles.userId, userId), eq(Schema.articles.sourceId, sourceId));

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

    const entries = articles.map(
      ({ rssSource, commentsUrl, ...article }): Sources.Queries.SourceArticle<ArticleListSource> => {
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
        };
      },
    );

    const count = await db.$count(Schema.articles, where);

    return {
      data: source,
      articles: bg.Page.of(entries, config.limit, (article) => ({
        createdAt: article.createdAt,
        id: article.id,
      })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export function createGetSourceQuery(deps: Dependencies): Sources.Queries.GetSource<ArticleListSource> {
  return new GetSourceQueryDrizzle(deps);
}
