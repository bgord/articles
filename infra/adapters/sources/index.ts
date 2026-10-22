import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedLinkDiscoverer } from "./feed-link-discoverer.adapter";
import { createFeedReader } from "./feed-reader.adapter";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export function createSourcesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    FeedLinkDiscoverer: createFeedLinkDiscoverer(Env, deps),
    FeedReader: createFeedReader(Env, deps),
  };
}
