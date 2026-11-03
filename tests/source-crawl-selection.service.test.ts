import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlSelection", () => {
  test("happy path - newest", () => {
    expect(Sources.Services.SourceCrawlSelection.for(mocks.T0, null)).toBeInstanceOf(
      Sources.Services.SourceCrawlSelectionNewestStrategy,
    );
  });

  test("happy path - window", () => {
    expect(Sources.Services.SourceCrawlSelection.for(mocks.T0, mocks.sourceLastAddedAt)).toBeInstanceOf(
      Sources.Services.SourceCrawlSelectionWindowStrategy,
    );
  });
});
