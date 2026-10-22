import { eq } from "drizzle-orm";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListActiveSourceIdsQueryDrizzle implements Sources.Queries.ListActiveSourceIds {
  async execute(): Promise<ReadonlyArray<Sources.VO.SourceIdType>> {
    const sources = await db.query.sources.findMany({
      columns: { id: true },
      where: eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
    });

    return sources.map((source) => source.id);
  }
}

export const ListActiveSourceIdsQuery = new ListActiveSourceIdsQueryDrizzle();
