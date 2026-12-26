import * as v from "valibot";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Queries from "+sources/queries";
import * as VO from "+sources/value-objects";
import { SourceAddAvailability } from "./source-add-availability";

type Dependencies = { GetSourceAddFactsQuery: Queries.GetSourceAddFacts };

export class SourceAddAvailabilityReader {
  constructor(private readonly deps: Dependencies) {}

  async read(
    userId: Auth.VO.UserIdType,
    articleHosts: ReadonlyArray<Articles.VO.ArticleHostType>,
  ): Promise<SourceAddAvailability> {
    const hosts = articleHosts.map((host) => v.parse(VO.SourceHost, host));

    return new SourceAddAvailability(await this.deps.GetSourceAddFactsQuery.execute(userId, hosts));
  }
}
