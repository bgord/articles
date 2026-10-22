import type * as tools from "@bgord/tools";
import { and, eq, sql } from "drizzle-orm";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetActiveSourceQueryDrizzle implements Sources.Queries.GetActiveSource {
  async execute(sourceId: Sources.VO.SourceIdType): Promise<Sources.Queries.ActiveSource | null> {
    const [source] = await db
      .select({
        url: Schema.sources.url,
        userId: Schema.sources.userId,
        lastAddedAt: sql<tools.TimestampValueType | null>`max(${Schema.articles.createdAt})`,
      })
      .from(Schema.sources)
      .leftJoin(
        Schema.articles,
        and(
          eq(Schema.articles.sourceId, Schema.sources.id),
          eq(Schema.articles.userId, Schema.sources.userId),
        ),
      )
      .where(
        and(eq(Schema.sources.id, sourceId), eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active)),
      )
      .groupBy(Schema.sources.id);

    return source ?? null;
  }
}

export const GetActiveSourceQuery = new GetActiveSourceQueryDrizzle();
