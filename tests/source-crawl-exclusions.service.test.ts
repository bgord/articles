import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlExclusions", () => {
  test("happy path - excluded", () => {
    expect(Sources.Services.SourceCrawlExclusions.excludes(mocks.sourceCrawlItemYoutubeShort)).toEqual(true);
  });

  test("happy path - not excluded", () => {
    expect(Sources.Services.SourceCrawlExclusions.excludes(mocks.sourceCrawlItem)).toEqual(false);
  });
});
