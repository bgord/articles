import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceSuggestionsQueryDrizzle implements Sources.Queries.ListSourceSuggestions {
  async execute(userId: Auth.VO.UserIdType): Promise<Array<Sources.Queries.SourceSuggestion>> {
    return db
      .select({
        host: Schema.sourceSuggestions.host,
        feedUrl: Schema.sourceSuggestions.feedUrl,
      })
      .from(Schema.sourceSuggestions)
      .where(
        and(
          eq(Schema.sourceSuggestions.userId, userId),
          eq(Schema.sourceSuggestions.status, Sources.VO.SourceSuggestionStatusEnum.pending),
        ),
      )
      .orderBy(desc(Schema.sourceSuggestions.createdAt));
  }
}

export const ListSourceSuggestionsQuery = new ListSourceSuggestionsQueryDrizzle();
