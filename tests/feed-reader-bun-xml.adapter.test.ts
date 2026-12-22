import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { FeedReaderBunXmlAdapter } from "+infra/adapters/sources/feed-reader-bun-xml.adapter";
import * as mocks from "./mocks";

describe("FeedReaderBunXmlAdapter", () => {
  test("happy path - rss", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRss)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          title: mocks.sourceFeedItemTitle,
          commentsUrl: mocks.sourceFeedItemCommentsUrl,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
        {
          url: mocks.sourceFeedItemAnotherUrl,
          title: mocks.sourceFeedItemAnotherTitle,
          publishedAt: undefined,
        },
      ],
    });
  });

  test("happy path - encoded title", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRssEncodedTitle)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({ title: mocks.sourceFeedTitleEncoded, items: [] });
  });

  test("happy path - atom", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedAtom)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          title: mocks.sourceFeedItemTitle,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
        {
          url: mocks.sourceFeedItemAnotherUrl,
          title: mocks.sourceFeedItemAnotherTitle,
          publishedAt: mocks.sourceFeedItemUpdatedAt,
        },
      ],
    });
  });

  test("not modified", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 304 })),
    });

    await expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("not a feed", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedHtml)),
    });

    await expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("malformed", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedMalformed)),
    });

    await expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("undeclared entity", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRssUndeclaredEntity)),
    });

    await expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("server error", async () => {
    const adapter = new FeedReaderBunXmlAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 })),
    });

    await expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("fetch error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherBareAdapter();
    const adapter = new FeedReaderBunXmlAdapter({ WebPageFetcher });
    using _ = spyOn(WebPageFetcher, "fetch").mockRejectedValue(new Error("network"));

    await expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });
});
