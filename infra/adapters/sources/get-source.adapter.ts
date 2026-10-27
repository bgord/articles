import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { ListSourcesQuery: Sources.Queries.ListSources };

class GetSourceQueryDrizzle implements Sources.Queries.GetSource {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
  ): Promise<Sources.Queries.SourceGetResponse | null> {
    const sources = await this.deps.ListSourcesQuery.execute(userId);
    const source = sources.data.find((source) => source.id === sourceId);

    if (!source) return null;

    const articles = await db
      .select({
        id: Schema.articles.id,
        url: Schema.articles.url,
        title: Schema.articles.title,
        status: Schema.articles.status,
        createdAt: Schema.articles.createdAt,
      })
      .from(Schema.articles)
      .where(and(eq(Schema.articles.userId, userId), eq(Schema.articles.sourceId, sourceId)))
      .orderBy(desc(Schema.articles.createdAt), desc(Schema.articles.id))
      .limit(Sources.VO.SourceArticlesPreviewLimit);

    return { data: source, articles };
  }
}

export function createGetSourceQuery(deps: Dependencies): Sources.Queries.GetSource {
  return new GetSourceQueryDrizzle(deps);
}
