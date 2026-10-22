import { and, eq } from "drizzle-orm";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetActiveSourceQueryDrizzle implements Sources.Queries.GetActiveSource {
  async execute(sourceId: Sources.VO.SourceIdType): Promise<Sources.Queries.ActiveSource | null> {
    const source = await db.query.sources.findFirst({
      columns: { url: true, userId: true },
      where: and(
        eq(Schema.sources.id, sourceId),
        eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active),
      ),
    });

    return source ?? null;
  }
}

export const GetActiveSourceQuery = new GetActiveSourceQueryDrizzle();
