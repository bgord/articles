import { and, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetSourceIconQueryDrizzle implements Sources.Queries.GetSourceIcon {
  async execute(
    userId: Auth.VO.UserIdType,
    sourceId: Sources.VO.SourceIdType,
  ): Promise<Sources.Queries.StoredSourceIcon | null> {
    const [icon] = await db
      .select({ bytes: Schema.sourceIcons.bytes, contentType: Schema.sourceIcons.contentType })
      .from(Schema.sourceIcons)
      .innerJoin(Schema.sources, eq(Schema.sources.id, Schema.sourceIcons.sourceId))
      .where(and(eq(Schema.sourceIcons.sourceId, sourceId), eq(Schema.sources.userId, userId)));

    if (!(icon?.bytes && icon.contentType)) return null;

    return { bytes: icon.bytes, contentType: icon.contentType };
  }
}

export const GetSourceIconQuery = new GetSourceIconQueryDrizzle();
