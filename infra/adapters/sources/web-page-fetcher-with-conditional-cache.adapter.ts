import type * as bg from "@bgord/bun";

type Dependencies = { inner: bg.WebPageFetcherPort };

type Entry = { validators: Record<string, string>; body: ArrayBuffer; headers: Headers };

export class WebPageFetcherWithConditionalCacheAdapter implements bg.WebPageFetcherPort {
  private readonly cache = new Map<string, Entry>();

  constructor(private readonly deps: Dependencies) {}

  async fetch(url: string, options?: bg.WebPageFetcherOptions): Promise<Response> {
    const cached = this.cache.get(url);

    const response = await this.deps.inner.fetch(url, {
      ...options,
      headers: { ...Object.fromEntries(new Headers(options?.headers)), ...cached?.validators },
    });

    if (response.status === 304 && cached) {
      return new Response(cached.body, { status: 200, headers: cached.headers });
    }

    if (!response.ok) return response;

    const etag = response.headers.get("etag");
    const lastModified = response.headers.get("last-modified");

    if (!(etag || lastModified)) return response;

    const body = await response.arrayBuffer();

    this.cache.set(url, {
      validators: {
        ...(etag ? { "if-none-match": etag } : {}),
        ...(lastModified ? { "if-modified-since": lastModified } : {}),
      },
      body,
      headers: response.headers,
    });

    return new Response(body, { status: response.status, headers: response.headers });
  }
}
