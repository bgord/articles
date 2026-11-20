import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";

type Config = { max: tools.Size };

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createWebPageFetcher(config: Config, deps: Dependencies): bg.WebPageFetcherPort {
  const bare = new bg.WebPageFetcherBareAdapter();
  const limited = new bg.WebPageFetcherWithSizeLimitAdapter({ max: config.max }, { inner: bare });

  return new bg.WebPageFetcherWithTimeoutAdapter(
    { timeout: tools.Duration.Seconds(5) },
    { ...deps, inner: limited },
  );
}
