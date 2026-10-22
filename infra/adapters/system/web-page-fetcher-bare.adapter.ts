import type * as System from "+system";

export class WebPageFetcherBareAdapter implements System.Ports.WebPageFetcherPort {
  async fetch(url: string, signal?: AbortSignal): Promise<Response> {
    return fetch(url, { signal });
  }
}
