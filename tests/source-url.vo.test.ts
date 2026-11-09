import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceUrl", () => {
  test("parts", () => {
    const result = Sources.VO.SourceUrl.fromValue(mocks.sourceUrl).parts();

    expect(result).toEqual(mocks.sourceUrlParts);
  });

  test("parts - www and query", () => {
    const result = Sources.VO.SourceUrl.fromValue(mocks.sourceUrlWithWww).parts();

    expect(result).toEqual(mocks.sourceUrlWithWwwParts);
  });

  test("parts - root", () => {
    const result = Sources.VO.SourceUrl.fromValue(mocks.sourceUrlRoot).parts();

    expect(result).toEqual(mocks.sourceUrlRootParts);
  });

  test("host", () => {
    const result = Sources.VO.SourceUrl.fromValue(mocks.sourceUrlWithWww).host();

    expect(result).toEqual(mocks.sourceUrlWithWwwParts.host);
  });

  test("origin", () => {
    const result = Sources.VO.SourceUrl.fromValue(mocks.sourceUrlWithWww).origin();

    expect(result).toEqual(v.parse(Sources.VO.SourceUrlValue, "https://www.example.com"));
  });
});
