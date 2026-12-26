import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, desc, eq, sql } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import { ArticleListItemMapper } from "+infra/adapters/articles/article-list-item.mapper";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";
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
      columns: { ...ArticleListItemMapper.COLUMNS, status: true },
      with: ArticleListItemMapper.WITH,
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

    const entries = articles.map((article): Sources.Queries.SourceArticle<ArticleListSource> => ({
      ...ArticleListItemMapper.from(article),
      status: article.status,
    }));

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
