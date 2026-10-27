import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, sql } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { ListSourcesQuery: Sources.Queries.ListSources };

class GetSourceQueryDrizzle implements Sources.Queries.GetSource {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
    config: Sources.Queries.SourceArticlePageConfig,
  ): Promise<Sources.Queries.SourceGetResponse | null> {
    const sources = await this.deps.ListSourcesQuery.execute(userId);
    const source = sources.data.find((source) => source.id === sourceId);

    if (!source) return null;

    const where = and(eq(Schema.articles.userId, userId), eq(Schema.articles.sourceId, sourceId));

    const articles = await db
      .select({
        id: Schema.articles.id,
        url: Schema.articles.url,
        title: Schema.articles.title,
        status: Schema.articles.status,
        createdAt: Schema.articles.createdAt,
      })
      .from(Schema.articles)
      .where(
        and(
          where,
          config.cursor
            ? sql`(${Schema.articles.createdAt}, ${Schema.articles.id})
                < (${config.cursor.createdAt}, ${config.cursor.id})`
            : undefined,
        ),
      )
      .orderBy(desc(Schema.articles.createdAt), desc(Schema.articles.id))
      .limit(bg.Page.take(config.limit));

    const count = await db.$count(Schema.articles, where);

    return {
      data: source,
      articles: bg.Page.of(articles, config.limit, (article) => ({
        createdAt: article.createdAt,
        id: article.id,
      })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export function createGetSourceQuery(deps: Dependencies): Sources.Queries.GetSource {
  return new GetSourceQueryDrizzle(deps);
}
