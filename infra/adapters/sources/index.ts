import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createFeedReader } from "./feed-reader.adapter";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export function createSourcesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return { FeedReader: createFeedReader(Env, deps) };
}
