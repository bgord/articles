import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlWindow", () => {
  const crawlWindow = new Sources.Services.SourceCrawlWindow(mocks.T0, null);

  test("happy path", () => {
    expect(crawlWindow.includes(mocks.sourceCrawlWindowItem)).toEqual(true);
  });

  test("happy path - oldest", () => {
    expect(crawlWindow.includes(mocks.sourceCrawlWindowItemOldest)).toEqual(true);
  });

  test("happy path - end of today", () => {
    expect(crawlWindow.includes(mocks.sourceCrawlWindowItemEndOfToday)).toEqual(true);
  });

  test("too old", () => {
    expect(crawlWindow.includes(mocks.sourceCrawlWindowItemTooOld)).toEqual(false);
  });

  test("tomorrow", () => {
    expect(crawlWindow.includes(mocks.sourceCrawlWindowItemTomorrow)).toEqual(false);
  });

  test("undated", () => {
    expect(crawlWindow.includes(mocks.sourceCrawlWindowItemUndated)).toEqual(false);
  });

  test("happy path - within slack", () => {
    const processedWindow = new Sources.Services.SourceCrawlWindow(mocks.T0, mocks.sourceLastAddedAt);

    expect(processedWindow.includes(mocks.sourceCrawlWindowItemWithinSlack)).toEqual(true);
  });

  test("before last added", () => {
    const processedWindow = new Sources.Services.SourceCrawlWindow(mocks.T0, mocks.sourceLastAddedAt);

    expect(processedWindow.includes(mocks.sourceCrawlWindowItemBeforeLastAdded)).toEqual(false);
  });
});
