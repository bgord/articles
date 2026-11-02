import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceSuggestions", () => {
  test("rank - happy path", () => {
    const candidates = [
      mocks.sourceSuggestionCandidate,
      mocks.sourceSuggestionCandidateMoreRead,
      mocks.sourceSuggestionCandidateHigherReadShare,
    ];

    const result = Sources.Services.SourceSuggestions.rank(candidates);

    expect(result).toEqual([
      mocks.sourceSuggestionCandidateHigherReadShare,
      mocks.sourceSuggestionCandidateMoreRead,
      mocks.sourceSuggestionCandidate,
    ]);
  });
});
