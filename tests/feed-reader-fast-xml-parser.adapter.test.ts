import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { FeedReaderFastXmlParserAdapter } from "+infra/adapters/sources/feed-reader-fast-xml-parser.adapter";
import * as mocks from "./mocks";

describe("FeedReaderFastXmlParserAdapter", () => {
  test("happy path - rss", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRss)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          commentsUrl: mocks.sourceFeedItemCommentsUrl,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
        { url: mocks.sourceFeedItemAnotherUrl, publishedAt: undefined },
      ],
    });
  });

  test("happy path - encoded title", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRssEncodedTitle)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({ title: mocks.sourceFeedTitleEncoded, items: [] });
  });

  test("happy path - atom", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedAtom)),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        { url: mocks.sourceFeedItemUrl, publishedAt: mocks.sourceFeedItemPublishedAt },
        { url: mocks.sourceFeedItemAnotherUrl, publishedAt: mocks.sourceFeedItemUpdatedAt },
      ],
    });
  });

  test("not modified", async () => {
    const adapter = new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 304 })),
    });

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({ items: [] });
  });

  test("conditional request", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceFeedRss, {
        headers: { etag: mocks.sourceFeedEtag, "last-modified": mocks.sourceFeedLastModified },
      }),
    );
    const adapter = new FeedReaderFastXmlParserAdapter({ WebPageFetcher });
    await adapter.read(mocks.sourceUrl);
    using fetch = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(null, { status: 304 }));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          commentsUrl: mocks.sourceFeedItemCommentsUrl,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
        { url: mocks.sourceFeedItemAnotherUrl, publishedAt: undefined },
      ],
    });
    expect(fetch).toHaveBeenCalledWith(mocks.sourceUrl, {
      headers: { "if-none-match": mocks.sourceFeedEtag, "if-modified-since": mocks.sourceFeedLastModified },
    });
  });

  test("conditional request - no validators", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(mocks.sourceFeedRss));
    const adapter = new FeedReaderFastXmlParserAdapter({ WebPageFetcher });
    await adapter.read(mocks.sourceUrl);
    using fetch = spyOn(WebPageFetcher, "fetch").mockResolvedValue(new Response(null, { status: 304 }));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          commentsUrl: mocks.sourceFeedItemCommentsUrl,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
        { url: mocks.sourceFeedItemAnotherUrl, publishedAt: undefined },
      ],
    });
    expect(fetch).toHaveBeenCalledWith(mocks.sourceUrl, { headers: {} });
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
