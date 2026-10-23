import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceUrlParts", () => {
  test("happy path", () => {
    const result = Sources.Services.SourceUrlParts.from(mocks.sourceUrl);

    expect(result).toEqual(mocks.sourceUrlParts);
  });

  test("happy path - www and query", () => {
    const result = Sources.Services.SourceUrlParts.from(mocks.sourceUrlWithWww);

    expect(result).toEqual(mocks.sourceUrlWithWwwParts);
  });

  test("happy path - root", () => {
    const result = Sources.Services.SourceUrlParts.from(mocks.sourceUrlRoot);

    expect(result).toEqual(mocks.sourceUrlRootParts);
  });
});
