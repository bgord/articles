import type * as Auth from "+auth";
import type * as Sources from "+sources";
import type { SourceListItemsReader } from "./source-list-items.reader";

type Dependencies = { SourceListItems: SourceListItemsReader };

class ListSourcesQueryDrizzle implements Sources.Queries.ListSources {
  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Sources.Queries.SourceListResponse> {
    return { data: await this.deps.SourceListItems.list(userId) };
  }
}

export function createListSourcesQuery(deps: Dependencies): Sources.Queries.ListSources {
  return new ListSourcesQueryDrizzle(deps);
}
