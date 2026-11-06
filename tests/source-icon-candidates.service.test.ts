import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceIconCandidates", () => {
  test("happy path", () => {
    expect(
      Sources.Services.SourceIconCandidates.build(mocks.sourcePageUrl, mocks.sourceIconPageLinks),
    ).toEqual([...mocks.sourceIconPageLinks, mocks.sourceIconFaviconUrl]);
  });

  test("happy path - without discovered", () => {
    expect(Sources.Services.SourceIconCandidates.build(mocks.sourcePageUrl, [])).toEqual([
      mocks.sourceIconFaviconUrl,
    ]);
  });

  test("happy path - declared favicon tried once, in its declared position", () => {
    expect(
      Sources.Services.SourceIconCandidates.build(mocks.sourcePageUrl, [
        mocks.sourceIconFaviconUrl,
        mocks.sourceIconUrl,
      ]),
    ).toEqual([mocks.sourceIconFaviconUrl, mocks.sourceIconUrl]);
  });

  test("happy path - invalid skipped", () => {
    expect(
      Sources.Services.SourceIconCandidates.build(mocks.sourcePageUrl, mocks.sourceIconLinksInvalid),
    ).toEqual([mocks.sourceIconFaviconUrl]);
  });
});
