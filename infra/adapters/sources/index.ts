import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedLinkDiscoverer } from "./feed-link-discoverer.adapter";
import { createFeedReader } from "./feed-reader.adapter";
import { GetActiveSourceQuery } from "./get-active-source.adapter";
import { createGetSourceQuery } from "./get-source.adapter";
import { GetSourceUrlForOwnerCountQuery } from "./get-source-url-for-owner-count.adapter";
import { ListActiveSourceIdsQuery } from "./list-active-source-ids.adapter";
import { createListSourcesQuery } from "./list-sources.adapter";
import { createSourceCrawlFailures } from "./source-crawl-failures.adapter";
import { createSourceCrawlRejections } from "./source-crawl-rejections.adapter";
import { createSourceFeedProbes } from "./source-feed-probes.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Sources.Aggregates.SourceEventType>;
  WebPageFetcher: bg.WebPageFetcherPort;
};

export function createSourcesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  const ListSourcesQuery = createListSourcesQuery(deps);

  return {
    FeedLinkDiscoverer: createFeedLinkDiscoverer(Env, deps),
    FeedReader: createFeedReader(Env, deps),
    GetActiveSourceQuery,
    GetSourceQuery: createGetSourceQuery({ ListSourcesQuery }),
    GetSourceUrlForOwnerCountQuery,
    ListActiveSourceIdsQuery,
    ListSourcesQuery,
    SourceCrawlFailures: createSourceCrawlFailures(deps),
    SourceCrawlRejections: createSourceCrawlRejections(Env),
    SourceFeedProbes: createSourceFeedProbes(deps),
    SourceRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Sources.Aggregates.Source }, deps),
  };
}
