import type * as bg from "@bgord/bun";
import { and, eq, or } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class SourceSuggestionsDrizzle implements Sources.Ports.SourceSuggestionsPort {
  constructor(private readonly deps: Dependencies) {}

  async suggest(
    userId: Auth.VO.UserIdType,
    suggestions: ReadonlyArray<Sources.Queries.SourceSuggestion>,
  ): Promise<void> {
    if (suggestions.length === 0) return;

    const now = this.deps.Clock.now().ms;

    await db
      .insert(Schema.sourceSuggestions)
      .values(
        suggestions.map((suggestion) => ({
          ...suggestion,
          userId,
          status: Sources.VO.SourceSuggestionStatusEnum.pending,
          createdAt: now,
          updatedAt: now,
        })),
      )
      .onConflictDoNothing();
  }

  async dismiss(userId: Auth.VO.UserIdType, host: Sources.VO.SourceHostType): Promise<void> {
    await db
      .update(Schema.sourceSuggestions)
      .set({ status: Sources.VO.SourceSuggestionStatusEnum.dismissed, updatedAt: this.deps.Clock.now().ms })
      .where(
        and(
          eq(Schema.sourceSuggestions.userId, userId),
          eq(Schema.sourceSuggestions.host, host),
          eq(Schema.sourceSuggestions.status, Sources.VO.SourceSuggestionStatusEnum.pending),
        ),
      );
  }

  async accept(
    userId: Auth.VO.UserIdType,
    host: Sources.VO.SourceHostType,
    url: Sources.VO.SourceUrlType,
  ): Promise<void> {
    await db
      .update(Schema.sourceSuggestions)
      .set({ status: Sources.VO.SourceSuggestionStatusEnum.accepted, updatedAt: this.deps.Clock.now().ms })
      .where(
        and(
          eq(Schema.sourceSuggestions.userId, userId),
          eq(Schema.sourceSuggestions.status, Sources.VO.SourceSuggestionStatusEnum.pending),
          or(eq(Schema.sourceSuggestions.host, host), eq(Schema.sourceSuggestions.feedUrl, url)),
        ),
      );
  }
}

export function createSourceSuggestions(deps: Dependencies): Sources.Ports.SourceSuggestionsPort {
  return new SourceSuggestionsDrizzle(deps);
}
