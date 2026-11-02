import { and, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceSuggestionsQueryDrizzle implements Sources.Queries.ListSourceSuggestions {
  async execute(userId: Auth.VO.UserIdType): Promise<Array<Sources.Queries.SourceSuggestion>> {
    return db
      .select({
        host: Schema.sourceSuggestions.host,
        read: Schema.sourceSuggestions.read,
        considered: Schema.sourceSuggestions.considered,
        feedUrl: Schema.sourceSuggestions.feedUrl,
      })
      .from(Schema.sourceSuggestions)
      .where(
        and(
          eq(Schema.sourceSuggestions.userId, userId),
          eq(Schema.sourceSuggestions.status, Sources.VO.SourceSuggestionStatusEnum.pending),
        ),
      );
  }
}

export const ListSourceSuggestionsQuery = new ListSourceSuggestionsQueryDrizzle();
