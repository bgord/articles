import type * as bg from "@bgord/bun";
import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";
import { selectSourceRows, toSourceListItem, toSourceQuality } from "./source-row";

type Dependencies = { Clock: bg.ClockPort };

class GetSourceQueryDrizzle implements Sources.Queries.GetSource {
  constructor(private readonly deps: Dependencies) {}

  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
  ): Promise<Sources.Queries.SourceGetResponse | null> {
    const [source] = await selectSourceRows(this.deps.Clock.now())
      .where(
        and(
          eq(Schema.sources.id, sourceId),
          eq(Schema.sources.userId, userId),
          eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
        ),
      )
      .groupBy(Schema.sources.id);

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

    const quality = toSourceQuality(source);

    return {
      data: {
        ...toSourceListItem(source),
        counts: { kept: quality.kept(), considered: quality.considered() },
      },
      articles,
    };
  }
}

export function createGetSourceQuery(deps: Dependencies): Sources.Queries.GetSource {
  return new GetSourceQueryDrizzle(deps);
}
