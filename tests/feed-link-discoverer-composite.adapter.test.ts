// cSpell:ignore linkedom
import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { FeedLinkDiscovererCompositeAdapter } from "+infra/adapters/sources/feed-link-discoverer-composite.adapter";
import { FeedLinkDiscovererLinkedomAdapter } from "+infra/adapters/sources/feed-link-discoverer-linkedom.adapter";
import { FeedLinkDiscovererYoutubeAdapter } from "+infra/adapters/sources/feed-link-discoverer-youtube.adapter";
import * as mocks from "./mocks";

const WebPageFetcher = new bg.WebPageFetcherBareAdapter();
const Linkedom = new FeedLinkDiscovererLinkedomAdapter({ WebPageFetcher });

const adapter = new FeedLinkDiscovererCompositeAdapter({
  inner: [new FeedLinkDiscovererYoutubeAdapter({ WebPageFetcher, FeedLinkDiscoverer: Linkedom }), Linkedom],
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
