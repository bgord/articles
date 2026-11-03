import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlSelectionNewestStrategy", () => {
  const strategy = new Sources.Services.SourceCrawlSelectionNewestStrategy(mocks.T0);

  test("happy path", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItem])).toEqual([mocks.sourceCrawlWindowItem]);
  });

  test("happy path - older than lookback", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemTooOld])).toEqual([mocks.sourceCrawlWindowItemTooOld]);
  });

  test("happy path - end of today", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemEndOfToday])).toEqual([
      mocks.sourceCrawlWindowItemEndOfToday,
    ]);
  });

  test("happy path - newest first", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemOldest, mocks.sourceCrawlWindowItem])).toEqual([
      mocks.sourceCrawlWindowItem,
      mocks.sourceCrawlWindowItemOldest,
    ]);
  });

  test("happy path - limit", () => {
    expect(strategy.select(mocks.sourceCrawlWindowItemsOverLimit)).toEqual(
      mocks.sourceCrawlWindowItemsOverLimit.slice(0, 20),
    );
  });

  test("tomorrow", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemTomorrow])).toEqual([]);
  });

  test("undated", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemUndated])).toEqual([]);
  });
});
