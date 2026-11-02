import type * as bg from "@bgord/bun";
import * as Sources from "+sources";

type Dependencies = { ListSourceSuggestionFactsQuery: Sources.Queries.ListSourceSuggestionFacts };

export const SourceSuggestionList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const facts = await deps.ListSourceSuggestionFactsQuery.execute(userId);

    return Response.json(Sources.Services.SourceSuggestions.from(facts));
  };
