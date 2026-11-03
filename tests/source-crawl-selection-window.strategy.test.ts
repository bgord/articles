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
    expect(strategy.select([mocks.sourceCrawlItem])).toEqual([mocks.sourceCrawlItem]);
  });

  test("happy path - end of today", () => {
    expect(strategy.select([mocks.sourceCrawlItemEndOfToday])).toEqual([
      mocks.sourceCrawlItemEndOfToday,
    ]);
  });

  test("happy path - within slack", () => {
    expect(strategy.select([mocks.sourceCrawlItemWithinSlack])).toEqual([
      mocks.sourceCrawlItemWithinSlack,
    ]);
  });

  test("happy path - oldest", () => {
    expect(longAgoStrategy.select([mocks.sourceCrawlItemOldest])).toEqual([
      mocks.sourceCrawlItemOldest,
    ]);
  });

  test("before last added", () => {
    expect(strategy.select([mocks.sourceCrawlItemBeforeLastAdded])).toEqual([]);
  });

  test("too old", () => {
    expect(longAgoStrategy.select([mocks.sourceCrawlItemTooOld])).toEqual([]);
  });

  test("tomorrow", () => {
    expect(strategy.select([mocks.sourceCrawlItemTomorrow])).toEqual([]);
  });

  test("undated", () => {
    expect(strategy.select([mocks.sourceCrawlItemUndated])).toEqual([]);
  });
});
