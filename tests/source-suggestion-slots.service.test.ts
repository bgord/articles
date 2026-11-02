import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceSuggestionSlots", () => {
  test("isFull - happy path", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFacts);

    const result = slots.isFull();

    expect(result).toEqual(false);
  });

  test("isFull - full", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFactsFull);

    const result = slots.isFull();

    expect(result).toEqual(true);
  });

  test("fill - happy path", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFacts);

    const result = slots.fill(mocks.articleHostCounts);

    expect(result).toEqual([mocks.sourceSuggestion]);
  });

  test("fill - unprobed", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFactsUnprobed);

    const result = slots.fill(mocks.articleHostCounts);

    expect(result).toEqual([]);
  });

  test("fill - followed", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFactsFollowed);

    const result = slots.fill(mocks.articleHostCounts);

    expect(result).toEqual([]);
  });

  test("fill - suggested", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFactsSuggested);

    const result = slots.fill(mocks.articleHostCounts);

    expect(result).toEqual([]);
  });

  test("fill - limit", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFactsOverLimit);

    const result = slots.fill(mocks.articleHostCountsOverLimit);

    expect(result).toHaveLength(10);
  });

  test("fill - limit - pending", () => {
    const slots = new Sources.Services.SourceSuggestionSlots(mocks.sourceSuggestionFactsOverLimitAlmostFull);

    const result = slots.fill(mocks.articleHostCountsOverLimit);

    expect(result).toHaveLength(1);
  });
});
