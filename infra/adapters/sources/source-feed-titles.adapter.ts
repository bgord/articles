import { eq } from "drizzle-orm";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class SourceFeedTitlesDrizzle implements Sources.Ports.SourceFeedTitlesPort {
  async record(sourceId: Sources.VO.SourceIdType, title: Sources.VO.SourceTitleType): Promise<void> {
    await db.update(Schema.sources).set({ title }).where(eq(Schema.sources.id, sourceId));
  }
}

export function createSourceFeedTitles(): Sources.Ports.SourceFeedTitlesPort {
  return new SourceFeedTitlesDrizzle();
}
