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

type Dependencies = { ListSourcesQuery: Sources.Queries.ListSources };

class GetSourceQueryDrizzle implements Sources.Queries.GetSource<ArticleListSource> {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
    config: Sources.Queries.SourceArticlePageConfig,
  ): Promise<Sources.Queries.SourceGetResponse<ArticleListSource> | null> {
    const sources = await this.deps.ListSourcesQuery.execute(userId);
    const source = sources.data.find((source) => source.id === sourceId);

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
        status: true,
        revision: true,
        createdAt: true,
      },
      with: { rssSource: { columns: { id: true, url: true, title: true, status: true } } },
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
      ({ rssSource, ...article }): Sources.Queries.SourceArticle<ArticleListSource> => {
        const url = Articles.VO.ArticleUrl.fromValue(article.url);

        return {
          ...article,
          url: url.parts(),
          kind: Articles.Services.ArticleKind.from(url),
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
