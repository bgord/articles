import { describe, expect, spyOn, test } from "bun:test";
import { FeedLinkDiscovererHtmlRewriterAdapter } from "+infra/adapters/sources/feed-link-discoverer-html-rewriter.adapter";
import { FeedLinkDiscovererYoutubeAdapter } from "+infra/adapters/sources/feed-link-discoverer-youtube.adapter";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import * as mocks from "./mocks";

const WebPageFetcher = new WebPageFetcherBareAdapter();

const adapter = new FeedLinkDiscovererYoutubeAdapter({
  WebPageFetcher,
  FeedLinkDiscoverer: new FeedLinkDiscovererHtmlRewriterAdapter({ WebPageFetcher }),
});

describe("FeedLinkDiscovererYoutubeAdapter", () => {
  test("happy path", async () => {
    const result = await adapter.discover(mocks.sourceYoutubeChannelUrl);

    expect(result).toEqual([mocks.sourceYoutubeFeedUrl]);
  });

  test("happy path - channel subpage", async () => {
    const result = await adapter.discover(mocks.sourceYoutubeChannelVideosUrl);

    expect(result).toEqual([mocks.sourceYoutubeFeedUrl]);
  });

  test("happy path - without www", async () => {
    const result = await adapter.discover(mocks.sourceYoutubeChannelUrlWithoutWww);

    expect(result).toEqual([mocks.sourceYoutubeFeedUrl]);
  });

  test("happy path - video", async () => {
    using _ = spyOn(global, "fetch")
      .mockResolvedValueOnce(Response.json(mocks.sourceYoutubeOembed))
      .mockResolvedValueOnce(new Response(mocks.sourceYoutubeChannelHtml, { headers: mocks.htmlHeaders }));

    const result = await adapter.discover(mocks.sourceYoutubeVideoUrl);

    expect(result).toEqual([mocks.sourceYoutubeFeedUrl]);
  });

  test("video - oembed invalid", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.sourceYoutubeOembedInvalid));

    const result = await adapter.discover(mocks.sourceYoutubeVideoUrl);

    expect(result).toEqual([]);
  });

  test("video - oembed not json", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourcePageHtmlWithoutLinks));

    const result = await adapter.discover(mocks.sourceYoutubeVideoUrl);

    expect(result).toEqual([]);
  });

  test("video - oembed server error", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 404 }));

    const result = await adapter.discover(mocks.sourceYoutubeVideoUrl);

    expect(result).toEqual([]);
  });

  test("video - oembed fetch error", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.discover(mocks.sourceYoutubeVideoUrl);

    expect(result).toEqual([]);
  });

  test("handle", async () => {
    const result = await adapter.discover(mocks.sourceYoutubeHandleUrl);

    expect(result).toEqual([]);
  });

  test("invalid channel id", async () => {
    const result = await adapter.discover(mocks.sourceYoutubeChannelUrlInvalidId);

    expect(result).toEqual([]);
  });

  test("other host", async () => {
    const result = await adapter.discover(mocks.sourceYoutubeChannelUrlOtherHost);

    expect(result).toEqual([]);
  });
});
