import type * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class SourceCrawlFailuresDrizzle implements Sources.Ports.SourceCrawlFailuresPort {
  constructor(private readonly deps: Dependencies) {}

  async record(
    sourceId: Sources.VO.SourceIdType,
    error: string,
    correlationId: bg.CorrelationIdType,
  ): Promise<void> {
    const now = this.deps.Clock.now().ms;

    await db
      .insert(Schema.sourceCrawlFailures)
      .values({
        sourceId,
        failingSince: now,
        lastFailedAt: now,
        lastCorrelationId: correlationId,
        lastError: error,
      })
      .onConflictDoUpdate({
        target: Schema.sourceCrawlFailures.sourceId,
        set: { lastFailedAt: now, lastCorrelationId: correlationId, lastError: error },
      });
  }

  async clear(sourceId: Sources.VO.SourceIdType): Promise<void> {
    await db.delete(Schema.sourceCrawlFailures).where(eq(Schema.sourceCrawlFailures.sourceId, sourceId));
  }
}

export function createSourceCrawlFailures(deps: Dependencies): Sources.Ports.SourceCrawlFailuresPort {
  return new SourceCrawlFailuresDrizzle(deps);
}
