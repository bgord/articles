import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceSuggestions", () => {
  test("from - happy path", () => {
    const result = Sources.Services.SourceSuggestions.from(
      [mocks.sourceSuggestionCandidate],
      [mocks.sourceUrl],
    );

    expect(result).toEqual([mocks.sourceSuggestion]);
  });

  test("from - happy path - at thresholds", () => {
    const result = Sources.Services.SourceSuggestions.from([mocks.sourceSuggestionCandidateAtThresholds], []);

    expect(result).toEqual([mocks.sourceSuggestion]);
  });

  test("from - followed", () => {
    const result = Sources.Services.SourceSuggestions.from(
      [mocks.sourceSuggestionCandidateFollowed],
      [mocks.sourceUrlWithWww],
    );

    expect(result).toEqual([]);
  });

  test("from - few articles", () => {
    const result = Sources.Services.SourceSuggestions.from([mocks.sourceSuggestionCandidateFewArticles], []);

    expect(result).toEqual([]);
  });

  test("from - nothing considered", () => {
    const result = Sources.Services.SourceSuggestions.from(
      [mocks.sourceSuggestionCandidateNothingConsidered],
      [],
    );

    expect(result).toEqual([]);
  });

  test("from - low quality", () => {
    const result = Sources.Services.SourceSuggestions.from([mocks.sourceSuggestionCandidateLowQuality], []);

    expect(result).toEqual([]);
  });

  test("from - ranked", () => {
    const result = Sources.Services.SourceSuggestions.from(
      [
        mocks.sourceSuggestionCandidate,
        mocks.sourceSuggestionCandidateMoreKept,
        mocks.sourceSuggestionCandidateHigherQuality,
      ],
      [],
    );

    expect(result.map((suggestion) => suggestion.host)).toEqual([
      mocks.sourceSuggestionCandidateHigherQuality.host,
      mocks.sourceSuggestionCandidateMoreKept.host,
      mocks.sourceSuggestionCandidate.host,
    ]);
  });

  test("from - limit", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionCandidatesOverLimit, []);

    expect(result).toHaveLength(10);
  });
});
