import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

const strategy = new Sources.Services.FeedFormatAtomStrategy();

describe("FeedFormatAtomStrategy", () => {
  test("happy path", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocument)).toEqual([
      { url: mocks.sourceFeedItemUrl, publishedAt: mocks.sourceFeedItemPublishedAt },
      { url: mocks.sourceFeedItemAnotherUrl, publishedAt: mocks.sourceFeedItemUpdatedAt },
    ]);
  });

  test("happy path - invalid entries", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentInvalidEntries)).toEqual([
      { url: mocks.sourceFeedItemUrl, publishedAt: undefined },
    ]);
  });

  test("happy path - empty", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentEmpty)).toEqual([]);
  });

  test("not atom - rss", () => {
    expect(strategy.read(mocks.sourceFeedRssDocument)).toEqual(null);
  });

  test("not atom - html", () => {
    expect(strategy.read(mocks.sourceFeedHtmlDocument)).toEqual(null);
  });
});
