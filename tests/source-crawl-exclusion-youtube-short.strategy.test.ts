import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlExclusionYoutubeShortStrategy", () => {
  const strategy = new Sources.Services.SourceCrawlExclusionYoutubeShortStrategy();

  test("happy path - youtube short", () => {
    expect(strategy.excludes(mocks.sourceCrawlItemYoutubeShort)).toEqual(true);
  });

  test("happy path - youtube short without www", () => {
    expect(strategy.excludes(mocks.sourceCrawlItemYoutubeShortWithoutWww)).toEqual(true);
  });

  test("happy path - youtube video", () => {
    expect(strategy.excludes(mocks.sourceCrawlItemYoutubeVideo)).toEqual(false);
  });

  test("happy path - non-youtube short", () => {
    expect(strategy.excludes(mocks.sourceCrawlItemNonYoutubeShort)).toEqual(false);
  });

  test("happy path - youtube short embedded in another url", () => {
    expect(strategy.excludes(mocks.sourceCrawlItemYoutubeShortEmbedded)).toEqual(false);
  });

  test("happy path - invalid url", () => {
    expect(strategy.excludes(mocks.sourceCrawlItemInvalidUrl)).toEqual(false);
  });
});
