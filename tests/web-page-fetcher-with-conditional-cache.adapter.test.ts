import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { WebPageFetcherWithConditionalCacheAdapter } from "+infra/adapters/sources/web-page-fetcher-with-conditional-cache.adapter";
import * as mocks from "./mocks";

describe("WebPageFetcherWithConditionalCacheAdapter", () => {
  test("happy path", async () => {
    const adapter = new WebPageFetcherWithConditionalCacheAdapter({
      inner: new bg.WebPageFetcherNoopAdapter(
        new Response(mocks.sourceFeedRss, { headers: { etag: mocks.sourceFeedEtag } }),
      ),
    });

    const response = await adapter.fetch(mocks.sourceUrl);

    expect(response.status).toEqual(200);
    expect(await response.text()).toEqual(mocks.sourceFeedRss);
  });

  test("conditional request", async () => {
    const inner = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceFeedRss, {
        headers: { etag: mocks.sourceFeedEtag, "last-modified": mocks.sourceFeedLastModified },
      }),
    );
    const adapter = new WebPageFetcherWithConditionalCacheAdapter({ inner });
    await adapter.fetch(mocks.sourceUrl);
    using fetch = spyOn(inner, "fetch").mockResolvedValue(new Response(null, { status: 304 }));

    const response = await adapter.fetch(mocks.sourceUrl);

    expect(response.status).toEqual(200);
    expect(await response.text()).toEqual(mocks.sourceFeedRss);
    expect(fetch).toHaveBeenCalledWith(mocks.sourceUrl, {
      headers: { "if-none-match": mocks.sourceFeedEtag, "if-modified-since": mocks.sourceFeedLastModified },
    });
  });

  test("conditional request - no validators", async () => {
    const inner = new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRss));
    const adapter = new WebPageFetcherWithConditionalCacheAdapter({ inner });
    await adapter.fetch(mocks.sourceUrl);
    using fetch = spyOn(inner, "fetch").mockResolvedValue(new Response(mocks.sourceFeedRss));

    await adapter.fetch(mocks.sourceUrl);

    expect(fetch).toHaveBeenCalledWith(mocks.sourceUrl, { headers: {} });
  });

  test("not modified - no cache", async () => {
    const adapter = new WebPageFetcherWithConditionalCacheAdapter({
      inner: new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 304 })),
    });

    const response = await adapter.fetch(mocks.sourceUrl);

    expect(response.status).toEqual(304);
  });

  test("server error", async () => {
    const inner = new bg.WebPageFetcherNoopAdapter(
      new Response(null, { status: 500, headers: { etag: mocks.sourceFeedEtag } }),
    );
    const adapter = new WebPageFetcherWithConditionalCacheAdapter({ inner });
    await adapter.fetch(mocks.sourceUrl);
    using fetch = spyOn(inner, "fetch").mockResolvedValue(new Response(null, { status: 304 }));

    const response = await adapter.fetch(mocks.sourceUrl);

    expect(response.status).toEqual(304);
    expect(fetch).toHaveBeenCalledWith(mocks.sourceUrl, { headers: {} });
  });
});
