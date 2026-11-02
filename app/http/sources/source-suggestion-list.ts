import type * as bg from "@bgord/bun";
import type * as Sources from "+sources";

type Dependencies = { ListSourceSuggestionsQuery: Sources.Queries.ListSourceSuggestions };

export const SourceSuggestionList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const suggestions = await deps.ListSourceSuggestionsQuery.execute(userId);

    return Response.json(suggestions);
  };
