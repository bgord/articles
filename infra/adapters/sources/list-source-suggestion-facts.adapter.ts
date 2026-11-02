import * as tools from "@bgord/tools";
import { eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceSuggestionFactsQueryDrizzle implements Sources.Queries.ListSourceSuggestionFacts {
  async execute(userId: Auth.VO.UserIdType): Promise<Sources.Queries.SourceSuggestionFacts> {
    const sources = await db
      .select({ id: Schema.sources.id, url: Schema.sources.url })
      .from(Schema.sources)
      .where(eq(Schema.sources.userId, userId));

    const probes = await db
      .select({ host: Schema.sourceFeedProbes.host, feedUrl: Schema.sourceFeedProbes.feedUrl })
      .from(Schema.sourceFeedProbes);

    const suggestions = await db
      .select({ host: Schema.sourceSuggestions.host, status: Schema.sourceSuggestions.status })
      .from(Schema.sourceSuggestions)
      .where(eq(Schema.sourceSuggestions.userId, userId));

    return {
      sources,
      feeds: new Map(
        probes.flatMap((probe) => (probe.feedUrl === null ? [] : [[probe.host, probe.feedUrl]])),
      ),
      suggested: new Set(suggestions.map((suggestion) => suggestion.host)),
      pending: tools.Int.nonNegative(
        suggestions.filter(
          (suggestion) => suggestion.status === Sources.VO.SourceSuggestionStatusEnum.pending,
        ).length,
      ),
    };
  }
}

export const ListSourceSuggestionFactsQuery = new ListSourceSuggestionFactsQueryDrizzle();
