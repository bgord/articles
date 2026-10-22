import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as System from "+system";

export type WebPageFetcherWithTimeoutAdapterDependencies = {
  TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort;
  inner: System.Ports.WebPageFetcherPort;
};
export type WebPageFetcherWithTimeoutAdapterConfig = { timeout: tools.Duration };

export class WebPageFetcherWithTimeoutAdapter implements System.Ports.WebPageFetcherPort {
  constructor(
    private readonly config: WebPageFetcherWithTimeoutAdapterConfig,
    private readonly deps: WebPageFetcherWithTimeoutAdapterDependencies,
  ) {}

  async fetch(url: string): Promise<Response> {
    return this.deps.TimeoutCancellableRunner.cancellable(async (signal) => {
      const response = await this.deps.inner.fetch(url, signal);

      return new Response(await response.arrayBuffer(), { status: response.status, headers: response.headers });
    }, this.config.timeout);
  }
}
