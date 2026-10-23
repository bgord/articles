import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import type * as System from "+system";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedLinkDiscoverer } from "./feed-link-discoverer.adapter";
import { createFeedReader } from "./feed-reader.adapter";
import { GetActiveSourceQuery } from "./get-active-source.adapter";
import { createGetSourceQuery } from "./get-source.adapter";
import { GetSourceUrlForOwnerCountQuery } from "./get-source-url-for-owner-count.adapter";
import { ListActiveSourceIdsQuery } from "./list-active-source-ids.adapter";
import { createListSourcesQuery } from "./list-sources.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Sources.Aggregates.SourceEventType>;
  WebPageFetcher: System.Ports.WebPageFetcherPort;
};

export function createSourcesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    FeedLinkDiscoverer: createFeedLinkDiscoverer(Env, deps),
    FeedReader: createFeedReader(Env, deps),
    GetActiveSourceQuery,
    GetSourceQuery: createGetSourceQuery(deps),
    GetSourceUrlForOwnerCountQuery,
    ListActiveSourceIdsQuery,
    ListSourcesQuery: createListSourcesQuery(deps),
    SourceRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Sources.Aggregates.Source }, deps),
  };
}
