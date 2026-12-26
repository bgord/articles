import { and, eq, inArray, isNull } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetSourceAddFactsQueryDrizzle implements Sources.Queries.GetSourceAddFacts {
  async execute(
    userId: Auth.VO.UserIdType,
    hosts: ReadonlyArray<Sources.VO.SourceHostType>,
  ): Promise<Sources.Queries.SourceAddFacts> {
    const sources = await db
      .select({ url: Schema.sources.url })
      .from(Schema.sources)
      .where(
        and(eq(Schema.sources.userId, userId), eq(Schema.sources.status, Sources.VO.SourceStatusEnum.active)),
      );

    const probes = await db
      .select({ host: Schema.sourceFeedProbes.host })
      .from(Schema.sourceFeedProbes)
      .where(and(inArray(Schema.sourceFeedProbes.host, [...hosts]), isNull(Schema.sourceFeedProbes.feedUrl)));

    return {
      sourceUrls: sources.map((source) => source.url),
      hostsWithoutFeed: probes.map((probe) => probe.host),
    };
  }
}

export const GetSourceAddFactsQuery = new GetSourceAddFactsQueryDrizzle();
