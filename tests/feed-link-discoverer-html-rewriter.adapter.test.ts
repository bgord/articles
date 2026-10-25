import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { FeedLinkDiscovererHtmlRewriterAdapter } from "+infra/adapters/sources/feed-link-discoverer-html-rewriter.adapter";
import * as mocks from "./mocks";

describe("FeedLinkDiscovererHtmlRewriterAdapter", () => {
  test("happy path", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourcePageHtml, { headers: mocks.htmlHeaders }),
    );
    const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([mocks.sourceUrl, mocks.sourcePageAtomUrl]);
  });

  test("happy path - invalid href skipped", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourcePageHtmlInvalidHref, { headers: mocks.htmlHeaders }),
    );
    const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([mocks.sourcePageAtomUrl]);
  });

  test("happy path - without links", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourcePageHtmlWithoutLinks, { headers: mocks.htmlHeaders }),
    );
    const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });

  test("not html", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceFeedRss, { headers: { "content-type": "application/rss+xml" } }),
    );
    const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });

  test("server error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 }));
    const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });

  test("fetch error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 }));
    const adapter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });
    using _ = spyOn(WebPageFetcher, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });
});
