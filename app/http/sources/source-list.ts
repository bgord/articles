import type * as bg from "@bgord/bun";
import type * as Sources from "+sources";

type Dependencies = { ListSourcesQuery: Sources.Queries.ListSources };

export const SourceList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const sources = await deps.ListSourcesQuery.execute(userId);

    return Response.json(sources);
  };
