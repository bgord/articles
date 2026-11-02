import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceSuggestions", () => {
  test("from - happy path", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFacts);

    expect(result).toEqual([mocks.sourceSuggestion]);
  });

  test("from - happy path - at thresholds", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsAtThresholds);

    expect(result).toEqual([mocks.sourceSuggestion]);
  });

  test("from - no feed", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsNoFeed);

    expect(result).toEqual([]);
  });

  test("from - dismissed", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsDismissed);

    expect(result).toEqual([]);
  });

  test("from - followed", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsFollowed);

    expect(result).toEqual([]);
  });

  test("from - few articles", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsFewArticles);

    expect(result).toEqual([]);
  });

  test("from - nothing considered", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsNothingConsidered);

    expect(result).toEqual([]);
  });

  test("from - low quality", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsLowQuality);

    expect(result).toEqual([]);
  });

  test("from - ranked", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsRanked);

    expect(result.map((suggestion) => suggestion.host)).toEqual([
      mocks.sourceHostFactsHigherQuality.host,
      mocks.sourceHostFactsMoreKept.host,
      mocks.sourceHostFacts.host,
    ]);
  });

  test("from - limit", () => {
    const result = Sources.Services.SourceSuggestions.from(mocks.sourceSuggestionFactsOverLimit);

    expect(result).toHaveLength(10);
  });
});
