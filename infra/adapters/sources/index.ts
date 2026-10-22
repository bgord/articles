import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedLinkDiscoverer } from "./feed-link-discoverer.adapter";
import { createFeedReader } from "./feed-reader.adapter";
import { GetSourceUrlForOwnerCountQuery } from "./get-source-url-for-owner-count.adapter";
import { createListSourcesQuery } from "./list-sources.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Sources.Aggregates.SourceEventType>;
  TimeoutRunner: bg.TimeoutRunnerPort;
};

export function createSourcesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    FeedLinkDiscoverer: createFeedLinkDiscoverer(Env, deps),
    FeedReader: createFeedReader(Env, deps),
    GetSourceUrlForOwnerCountQuery,
    ListSourcesQuery: createListSourcesQuery(deps),
    SourceRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Sources.Aggregates.Source }, deps),
  };
}
