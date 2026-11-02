import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedLinkDiscoverer } from "./feed-link-discoverer.adapter";
import { createFeedReader } from "./feed-reader.adapter";
import { GetActiveSourceQuery } from "./get-active-source.adapter";
import { createGetSourceQuery } from "./get-source.adapter";
import { GetSourceUrlForUserCountQuery } from "./get-source-url-for-user-count.adapter";
import { ListActiveSourceIdsQuery } from "./list-active-source-ids.adapter";
import { createListSourceCadencesQuery } from "./list-source-cadences.adapter";
import { ListSourceSuggestionFactsQuery } from "./list-source-suggestion-facts.adapter";
import { ListSourceSuggestionsQuery } from "./list-source-suggestions.adapter";
import { createListSourcesQuery } from "./list-sources.adapter";
import { createSourceCrawlFailures } from "./source-crawl-failures.adapter";
import { createSourceCrawlRejections } from "./source-crawl-rejections.adapter";
import { createSourceFeedProbes } from "./source-feed-probes.adapter";
import { createSourceFeedTitles } from "./source-feed-titles.adapter";
import { createSourceSuggestions } from "./source-suggestions.adapter";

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
    GetSourceUrlForUserCountQuery,
    ListActiveSourceIdsQuery,
    ListSourceCadencesQuery: createListSourceCadencesQuery(deps),
    ListSourceSuggestionFactsQuery,
    ListSourceSuggestionsQuery,
    ListSourcesQuery,
    SourceCrawlFailures: createSourceCrawlFailures(deps),
    SourceCrawlRejections: createSourceCrawlRejections(Env),
    SourceFeedProbes: createSourceFeedProbes(deps),
    SourceFeedTitles: createSourceFeedTitles(),
    SourceRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Sources.Aggregates.Source }, deps),
    SourceSuggestions: createSourceSuggestions(deps),
  };
}
