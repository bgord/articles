import { describe, expect, spyOn, test } from "bun:test";
import { FeedReaderFastXmlParserAdapter } from "+infra/adapters/sources/feed-reader-fast-xml-parser.adapter";
import * as bg from "@bgord/bun";
import * as mocks from "./mocks";

describe("FeedReaderFastXmlParserAdapter", () => {
  test("happy path - rss", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRss)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([
      { url: mocks.sourceFeedItemUrl, publishedAt: mocks.sourceFeedItemPublishedAt },
      { url: mocks.sourceFeedItemAnotherUrl, publishedAt: undefined },
    ]);
  });

  test("happy path - atom", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedAtom)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([
      { url: mocks.sourceFeedItemUrl, publishedAt: mocks.sourceFeedItemPublishedAt },
      { url: mocks.sourceFeedItemAnotherUrl, publishedAt: mocks.sourceFeedItemUpdatedAt },
    ]);
  });

  test("not a feed", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedHtml)),
    });

    expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("malformed", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedMalformed)),
    });

    expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("server error", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 })),
    });

    expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("fetch error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherBareAdapter();
    const adapter = new FeedReaderFastXmlParserAdapter({ WebPageFetcher });
    using _ = spyOn(WebPageFetcher, "fetch").mockRejectedValue(new Error("network"));

    expect(async () => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });
});
