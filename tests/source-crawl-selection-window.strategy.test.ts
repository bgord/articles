import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlSelectionWindowStrategy", () => {
  const strategy = new Sources.Services.SourceCrawlSelectionWindowStrategy(mocks.T0, mocks.sourceLastAddedAt);
  const longAgoStrategy = new Sources.Services.SourceCrawlSelectionWindowStrategy(
    mocks.T0,
    mocks.sourceLastAddedAtLongAgo,
  );

  test("happy path", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItem])).toEqual([mocks.sourceCrawlWindowItem]);
  });

  test("happy path - end of today", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemEndOfToday])).toEqual([
      mocks.sourceCrawlWindowItemEndOfToday,
    ]);
  });

  test("happy path - within slack", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemWithinSlack])).toEqual([
      mocks.sourceCrawlWindowItemWithinSlack,
    ]);
  });

  test("happy path - oldest", () => {
    expect(longAgoStrategy.select([mocks.sourceCrawlWindowItemOldest])).toEqual([
      mocks.sourceCrawlWindowItemOldest,
    ]);
  });

  test("before last added", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemBeforeLastAdded])).toEqual([]);
  });

  test("too old", () => {
    expect(longAgoStrategy.select([mocks.sourceCrawlWindowItemTooOld])).toEqual([]);
  });

  test("tomorrow", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemTomorrow])).toEqual([]);
  });

  test("undated", () => {
    expect(strategy.select([mocks.sourceCrawlWindowItemUndated])).toEqual([]);
  });
});
