import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class SourceSuggestionDismissalsDrizzle implements Sources.Ports.SourceSuggestionDismissalsPort {
  constructor(private readonly deps: Dependencies) {}

  async dismiss(userId: Auth.VO.UserIdType, host: Sources.VO.SourceHostType): Promise<void> {
    await db
      .insert(Schema.sourceSuggestionDismissals)
      .values({ userId, host, createdAt: this.deps.Clock.now().ms })
      .onConflictDoNothing();
  }
}

export function createSourceSuggestionDismissals(
  deps: Dependencies,
): Sources.Ports.SourceSuggestionDismissalsPort {
  return new SourceSuggestionDismissalsDrizzle(deps);
}
