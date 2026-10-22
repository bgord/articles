import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceUrlCandidates", () => {
  test("happy path", () => {
    expect(
      Sources.Services.SourceUrlCandidates.build(mocks.sourcePageUrl, mocks.sourcePageDiscoveredLinks),
    ).toEqual(mocks.sourcePageCandidates);
  });

  test("happy path - without discovered", () => {
    expect(Sources.Services.SourceUrlCandidates.build(mocks.sourcePageUrl, [])).toEqual(
      mocks.sourcePageCandidatesWithoutDiscovered,
    );
  });

  test("happy path - invalid skipped", () => {
    expect(
      Sources.Services.SourceUrlCandidates.build(mocks.sourcePageUrl, mocks.sourcePageDiscoveredLinksInvalid),
    ).toEqual(mocks.sourcePageCandidatesWithoutDiscovered);
  });
});
