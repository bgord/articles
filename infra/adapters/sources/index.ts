import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedLinkDiscoverer } from "./feed-link-discoverer.adapter";
import { createFeedReader } from "./feed-reader.adapter";
import { GetActiveSourceQuery } from "./get-active-source.adapter";
import { GetSourceAddFactsQuery } from "./get-source-add-facts.adapter";
import { GetSourceIconQuery } from "./get-source-icon.adapter";
import { GetSourceUrlForUserCountQuery } from "./get-source-url-for-user-count.adapter";
import { createGetSourceQuery } from "./get-source.adapter";
import { ListActiveSourceIdsQuery } from "./list-active-source-ids.adapter";
import { createListSourceCadencesQuery } from "./list-source-cadences.adapter";
import { ListSourceIdsDueIconCheckQuery } from "./list-source-ids-due-icon-check.adapter";
import { createListSourcesQuery } from "./list-sources.adapter";
import { createSourceCrawlFailures } from "./source-crawl-failures.adapter";
import { createSourceCrawlRejections } from "./source-crawl-rejections.adapter";
import { createSourceFeedProbes } from "./source-feed-probes.adapter";
import { createSourceFeedTitles } from "./source-feed-titles.adapter";
import { createSourceIconLinkDiscoverer } from "./source-icon-link-discoverer.adapter";
import { createSourceIconReader } from "./source-icon-reader.adapter";
import { createSourceIcons } from "./source-icons.adapter";
import { SourceListItemsReader } from "./source-list-items.reader";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Sources.Aggregates.SourceEventType>;
  WebPageFetcher: bg.WebPageFetcherPort;
  TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort;
};

export function createSourcesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  const SourceListItems = new SourceListItemsReader(deps);

  return {
    FeedLinkDiscoverer: createFeedLinkDiscoverer(Env, deps),
    FeedReader: createFeedReader(Env, deps),
    GetActiveSourceQuery,
    GetSourceQuery: createGetSourceQuery({ SourceListItems }),
    GetSourceAddFactsQuery,
    GetSourceIconQuery,
    GetSourceUrlForUserCountQuery,
    ListActiveSourceIdsQuery,
    ListSourceCadencesQuery: createListSourceCadencesQuery(deps),
    ListSourceIdsDueIconCheckQuery,
    ListSourcesQuery: createListSourcesQuery({ SourceListItems }),
    SourceCrawlFailures: createSourceCrawlFailures(deps),
    SourceCrawlRejections: createSourceCrawlRejections(Env),
    SourceFeedProbes: createSourceFeedProbes(deps),
    SourceFeedTitles: createSourceFeedTitles(),
    SourceIconLinkDiscoverer: createSourceIconLinkDiscoverer(Env, deps),
    SourceIconReader: createSourceIconReader(Env, deps),
    SourceIcons: createSourceIcons(deps),
    SourceRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Sources.Aggregates.Source }, deps),
  };
}
