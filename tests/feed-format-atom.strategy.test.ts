import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

const strategy = new Sources.Services.FeedFormatAtomStrategy();

describe("FeedFormatAtomStrategy", () => {
  test("happy path", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocument)).toEqual({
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

  test("happy path - single entry", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentSingleEntry)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          title: mocks.sourceFeedItemTitle,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
      ],
    });
  });

  test("happy path - invalid entries", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentInvalidEntries)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [{ url: mocks.sourceFeedItemUrl, publishedAt: undefined }],
    });
  });

  test("happy path - invalid entry title", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentInvalidEntryTitle)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [{ url: mocks.sourceFeedItemUrl, title: undefined, publishedAt: undefined }],
    });
  });

  test("happy path - empty", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentEmpty)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [],
    });
  });

  test("happy path - html title", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentHtmlTitle)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [],
    });
  });

  test("happy path - untitled", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentUntitled)).toEqual({ title: undefined, items: [] });
  });

  test("happy path - invalid title", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocumentInvalidTitle)).toEqual({ title: undefined, items: [] });
  });

  test("not atom - rss", () => {
    expect(strategy.read(mocks.sourceFeedRssDocument)).toEqual(null);
  });

  test("not atom - html", () => {
    expect(strategy.read(mocks.sourceFeedHtmlDocument)).toEqual(null);
  });
});
