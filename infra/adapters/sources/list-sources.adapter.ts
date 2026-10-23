import type * as bg from "@bgord/bun";
import { and, desc, eq } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import * as Schema from "+infra/schema";
import { selectSourceRows, toSourceListItem } from "./source-row";

type Dependencies = { Clock: bg.ClockPort };

class ListSourcesQueryDrizzle implements Sources.Queries.ListSources {
  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Sources.Queries.SourceListResponse> {
    const sources = await selectSourceRows(this.deps.Clock.now())
      .where(
        and(eq(Schema.sources.userId, userId), eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active)),
      )
      .groupBy(Schema.sources.id)
      .orderBy(desc(Schema.sources.createdAt));

    return { data: sources.map(toSourceListItem) };
  }
}

export function createListSourcesQuery(deps: Dependencies): Sources.Queries.ListSources {
  return new ListSourcesQueryDrizzle(deps);
}
