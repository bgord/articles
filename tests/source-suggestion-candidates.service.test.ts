import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceSuggestionCandidates", () => {
  test("from - happy path", () => {
    const candidates = Sources.Services.SourceSuggestionCandidates.from(
      mocks.articleHostCounts,
      mocks.sourceHosts,
      mocks.sourceFeeds,
    );

    expect(candidates).toEqual(mocks.sourceSuggestionCandidates);
  });

  test("from - empty", () => {
    const candidates = Sources.Services.SourceSuggestionCandidates.from(
      [],
      mocks.sourceHosts,
      mocks.sourceFeeds,
    );

    expect(candidates).toEqual([]);
  });
});
