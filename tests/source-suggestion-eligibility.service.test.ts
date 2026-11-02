import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceSuggestionEligibility", () => {
  test("isEligible - happy path", () => {
    const eligibility = new Sources.Services.SourceSuggestionEligibility(new Set(), new Set());

    const result = eligibility.isEligible(mocks.sourceSuggestionCandidate);

    expect(result).toEqual(true);
  });

  test("isEligible - few indirect", () => {
    const eligibility = new Sources.Services.SourceSuggestionEligibility(new Set(), new Set());

    const result = eligibility.isEligible(mocks.sourceSuggestionCandidateFewIndirect);

    expect(result).toEqual(false);
  });

  test("isEligible - nothing considered", () => {
    const eligibility = new Sources.Services.SourceSuggestionEligibility(new Set(), new Set());

    const result = eligibility.isEligible(mocks.sourceSuggestionCandidateNothingConsidered);

    expect(result).toEqual(false);
  });

  test("isEligible - low read share", () => {
    const eligibility = new Sources.Services.SourceSuggestionEligibility(new Set(), new Set());

    const result = eligibility.isEligible(mocks.sourceSuggestionCandidateLowReadShare);

    expect(result).toEqual(false);
  });

  test("isEligible - followed", () => {
    const eligibility = new Sources.Services.SourceSuggestionEligibility(
      new Set([mocks.sourceSuggestionHost]),
      new Set(),
    );

    const result = eligibility.isEligible(mocks.sourceSuggestionCandidate);

    expect(result).toEqual(false);
  });

  test("isEligible - suggested", () => {
    const eligibility = new Sources.Services.SourceSuggestionEligibility(
      new Set(),
      new Set([mocks.sourceSuggestionHost]),
    );

    const result = eligibility.isEligible(mocks.sourceSuggestionCandidate);

    expect(result).toEqual(false);
  });
});
