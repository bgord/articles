import { describe, expect, spyOn, test } from "bun:test";
import { FeedLinkDiscovererCompositeAdapter } from "+infra/adapters/sources/feed-link-discoverer-composite.adapter";
import { FeedLinkDiscovererHtmlRewriterAdapter } from "+infra/adapters/sources/feed-link-discoverer-html-rewriter.adapter";
import { FeedLinkDiscovererYoutubeAdapter } from "+infra/adapters/sources/feed-link-discoverer-youtube.adapter";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import * as mocks from "./mocks";

const WebPageFetcher = new WebPageFetcherBareAdapter();

const HtmlRewriter = new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher });

const adapter = new FeedLinkDiscovererCompositeAdapter({
  inner: [
    new FeedLinkDiscovererYoutubeAdapter({ WebPageFetcher, FeedLinkDiscoverer: HtmlRewriter }),
    HtmlRewriter,
  ],
});

describe("FeedLinkDiscovererCompositeAdapter", () => {
  test("happy path", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.sourceYoutubeChannelHtml, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.discover(mocks.sourceYoutubeChannelUrl);

    expect(result).toEqual([mocks.sourceYoutubeFeedUrl, mocks.sourceYoutubeFeedUrl]);
  });

  test("happy path - without links", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.sourcePageHtmlWithoutLinks, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual([]);
  });
});
