import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlSelectionNewestStrategy", () => {
  const strategy = new Sources.Services.SourceCrawlSelectionNewestStrategy(mocks.T0);

  test("happy path", () => {
    expect(strategy.select([mocks.sourceCrawlItem])).toEqual([mocks.sourceCrawlItem]);
  });

  test("happy path - older than lookback", () => {
    expect(strategy.select([mocks.sourceCrawlItemTooOld])).toEqual([mocks.sourceCrawlItemTooOld]);
  });

  test("happy path - end of today", () => {
    expect(strategy.select([mocks.sourceCrawlItemEndOfToday])).toEqual([
      mocks.sourceCrawlItemEndOfToday,
    ]);
  });

  test("happy path - newest first", () => {
    expect(strategy.select([mocks.sourceCrawlItemOldest, mocks.sourceCrawlItem])).toEqual([
      mocks.sourceCrawlItem,
      mocks.sourceCrawlItemOldest,
    ]);
  });

  test("happy path - limit", () => {
    expect(strategy.select(mocks.sourceCrawlItemsOverLimit)).toEqual(
      mocks.sourceCrawlItemsOverLimit.slice(0, 20),
    );
  });

  test("tomorrow", () => {
    expect(strategy.select([mocks.sourceCrawlItemTomorrow])).toEqual([]);
  });

  test("undated", () => {
    expect(strategy.select([mocks.sourceCrawlItemUndated])).toEqual([]);
  });
});
