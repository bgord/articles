import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { FeedReaderFastXmlParserAdapter } from "+infra/adapters/sources/feed-reader-fast-xml-parser.adapter";
import * as mocks from "./mocks";

const adapter = new FeedReaderFastXmlParserAdapter({ TimeoutRunner: new bg.TimeoutRunnerNoopAdapter() });

describe("FeedReaderFastXmlParserAdapter", () => {
  test("happy path - rss", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedRss));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([
      { url: mocks.sourceFeedItemUrl, publishedAt: mocks.sourceFeedItemPublishedAt },
      { url: mocks.sourceFeedItemAnotherUrl, publishedAt: undefined },
    ]);
  });

  test("happy path - rss invalid items", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedRssInvalidItems));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([{ url: mocks.sourceFeedItemUrl, publishedAt: undefined }]);
  });

  test("happy path - rss empty", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedRssEmpty));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([]);
  });

  test("happy path - atom", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedAtom));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([
      { url: mocks.sourceFeedItemUrl, publishedAt: mocks.sourceFeedItemPublishedAt },
      { url: mocks.sourceFeedItemAnotherUrl, publishedAt: mocks.sourceFeedItemUpdatedAt },
    ]);
  });

  test("happy path - atom invalid entries", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedAtomInvalidEntries));

    const result = await adapter.read(mocks.sourceUrl);

    expect(result).toEqual([{ url: mocks.sourceFeedItemUrl, publishedAt: undefined }]);
  });

  test("not a feed", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedHtml));

    await expect(() => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("malformed", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.sourceFeedMalformed));

    await expect(() => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("server error", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    await expect(() => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });

  test("fetch error", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    await expect(() => adapter.read(mocks.sourceUrl)).toThrow("source.feed.unreadable");
  });
});
