import type * as Sources from "+sources";
import { endpoint, respond } from "../endpoint";

type Dependencies = { ListSourcesQuery: Sources.Queries.ListSources };

export const SourceList = (deps: Dependencies) =>
  endpoint({}, async ({ identity }) => {
    const userId = identity.authenticatedUserId();

    const sources = await deps.ListSourcesQuery.execute(userId);

    return respond(sources);
  });
