export interface WebPageFetcherPort {
  fetch(url: string, signal?: AbortSignal): Promise<Response>;
}
