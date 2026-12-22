import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

const strategy = new Sources.Services.FeedFormatRssStrategy();

describe("FeedFormatRssStrategy", () => {
  test("happy path", () => {
    expect(strategy.read(mocks.sourceFeedRssDocument)).toEqual({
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

  test("happy path - single item", () => {
    expect(strategy.read(mocks.sourceFeedRssDocumentSingleItem)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [
        {
          url: mocks.sourceFeedItemUrl,
          title: mocks.sourceFeedItemTitle,
          commentsUrl: mocks.sourceFeedItemCommentsUrl,
          publishedAt: mocks.sourceFeedItemPublishedAt,
        },
      ],
    });
  });

  test("happy path - invalid items", () => {
    expect(strategy.read(mocks.sourceFeedRssDocumentInvalidItems)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [{ url: mocks.sourceFeedItemUrl, publishedAt: undefined }],
    });
  });

  test("happy path - invalid item title", () => {
    expect(strategy.read(mocks.sourceFeedRssDocumentInvalidItemTitle)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [{ url: mocks.sourceFeedItemUrl, title: undefined, publishedAt: undefined }],
    });
  });

  test("happy path - empty", () => {
    expect(strategy.read(mocks.sourceFeedRssDocumentEmpty)).toEqual({
      title: mocks.sourceFeedTitle,
      items: [],
    });
  });

  test("happy path - untitled", () => {
    expect(strategy.read(mocks.sourceFeedRssDocumentUntitled)).toEqual({ title: undefined, items: [] });
  });

  test("happy path - invalid title", () => {
    expect(strategy.read(mocks.sourceFeedRssDocumentInvalidTitle)).toEqual({ title: undefined, items: [] });
  });

  test("not rss - atom", () => {
    expect(strategy.read(mocks.sourceFeedAtomDocument)).toEqual(null);
  });

  test("not rss - html", () => {
    expect(strategy.read(mocks.sourceFeedHtmlDocument)).toEqual(null);
  });
});
