import type * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class SourceFeedProbesDrizzle implements Sources.Ports.SourceFeedProbesPort {
  constructor(private readonly deps: Dependencies) {}

  async exists(host: Sources.VO.SourceHostType): Promise<boolean> {
    const count = await db.$count(Schema.sourceFeedProbes, eq(Schema.sourceFeedProbes.host, host));

    return count > 0;
  }

  async record(
    host: Sources.VO.SourceHostType,
    feedUrl: Sources.VO.SourceUrlValueType | null,
  ): Promise<void> {
    const checkedAt = this.deps.Clock.now().ms;

    await db
      .insert(Schema.sourceFeedProbes)
      .values({ host, feedUrl, checkedAt })
      .onConflictDoUpdate({ target: Schema.sourceFeedProbes.host, set: { feedUrl, checkedAt } });
  }
}

export function createSourceFeedProbes(deps: Dependencies): Sources.Ports.SourceFeedProbesPort {
  return new SourceFeedProbesDrizzle(deps);
}
