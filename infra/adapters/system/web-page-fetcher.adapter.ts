import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as System from "+system";
import { WebPageFetcherBareAdapter } from "./web-page-fetcher-bare.adapter";
import { WebPageFetcherWithSizeLimitAdapter } from "./web-page-fetcher-with-size-limit.adapter";
import { WebPageFetcherWithTimeoutAdapter } from "./web-page-fetcher-with-timeout.adapter";

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createWebPageFetcher(deps: Dependencies): System.Ports.WebPageFetcherPort {
  const bare = new WebPageFetcherBareAdapter();
  const limited = new WebPageFetcherWithSizeLimitAdapter({ max: tools.Size.fromMB(5) }, { inner: bare });

  return new WebPageFetcherWithTimeoutAdapter(
    { timeout: tools.Duration.Seconds(5) },
    { ...deps, inner: limited },
  );
}
