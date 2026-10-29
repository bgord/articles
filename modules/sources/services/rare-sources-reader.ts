import type * as Auth from "+auth";
import type * as Queries from "+sources/queries";
import type * as VO from "+sources/value-objects";
import { SourceCadence } from "./source-cadence";

type Dependencies = { ListSourceCadencesQuery: Queries.ListSourceCadences };

export class RareSourcesReader {
  constructor(private readonly deps: Dependencies) {}

  async read(
    userId: Auth.VO.UserIdType,
    sourceIds: ReadonlyArray<VO.SourceIdType>,
  ): Promise<ReadonlySet<VO.SourceIdType>> {
    const cadences = await this.deps.ListSourceCadencesQuery.execute(userId, sourceIds);

    return new Set(
      [...cadences].filter(([, cadence]) => SourceCadence.isRare(cadence)).map(([sourceId]) => sourceId),
    );
  }
}
