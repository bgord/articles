import type * as tools from "@bgord/tools";
import { and, eq, isNull, lt, or } from "drizzle-orm";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceIdsDueIconCheckQueryDrizzle implements Sources.Queries.ListSourceIdsDueIconCheck {
  async execute(checkedBefore: tools.TimestampValueType): Promise<ReadonlyArray<Sources.VO.SourceIdType>> {
    const sources = await db
      .select({ id: Schema.sources.id })
      .from(Schema.sources)
      .leftJoin(Schema.sourceIcons, eq(Schema.sourceIcons.sourceId, Schema.sources.id))
      .where(
        and(
          eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
          or(isNull(Schema.sourceIcons.sourceId), lt(Schema.sourceIcons.checkedAt, checkedBefore)),
        ),
      );

    return sources.map((source) => source.id);
  }
}

export const ListSourceIdsDueIconCheckQuery = new ListSourceIdsDueIconCheckQueryDrizzle();
