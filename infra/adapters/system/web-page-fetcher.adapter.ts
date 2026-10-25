import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createWebPageFetcher(deps: Dependencies): bg.WebPageFetcherPort {
  const bare = new bg.WebPageFetcherBareAdapter();
  const limited = new bg.WebPageFetcherWithSizeLimitAdapter({ max: tools.Size.fromMB(5) }, { inner: bare });

  return new bg.WebPageFetcherWithTimeoutAdapter(
    { timeout: tools.Duration.Seconds(5) },
    { ...deps, inner: limited },
  );
}
