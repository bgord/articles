import { describe, expect, spyOn, test } from "bun:test";
import { FeedLinkDiscovererHtmlRewriterAdapter } from "+infra/adapters/sources/feed-link-discoverer-html-rewriter.adapter";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import * as mocks from "./mocks";

const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({
  WebPageFetcher: new WebPageFetcherBareAdapter(),
});

describe("FeedLinkDiscovererHtmlRewriterAdapter", () => {
  test("happy path", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.sourcePageHtml, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([mocks.sourceUrl, mocks.sourcePageAtomUrl]);
  });

  test("happy path - invalid href skipped", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.sourcePageHtmlInvalidHref, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([mocks.sourcePageAtomUrl]);
  });

  test("happy path - without links", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.sourcePageHtmlWithoutLinks, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });

  test("not html", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.sourceFeedRss, { headers: { "content-type": "application/rss+xml" } }),
    );

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });

  test("server error", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });

  test("fetch error", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });
});
