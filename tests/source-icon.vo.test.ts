import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceIcon", () => {
  test("happy path", () => {
    expect(Sources.VO.SourceIcon.parse(mocks.sourceIconFile)).toEqual(mocks.sourceIconFile);
  });

  test("happy path - exactly the maximum size", () => {
    expect(Sources.VO.SourceIcon.parse(mocks.sourceIconFileAtMaxSize)).toEqual(mocks.sourceIconFileAtMaxSize);
  });

  test("over the maximum size", () => {
    expect(Sources.VO.SourceIcon.parse(mocks.sourceIconFileOverMaxSize)).toEqual(null);
  });

  test("detected type outside the allowlist", () => {
    expect(Sources.VO.SourceIcon.parse(mocks.sourceIconFileOutsideAllowlist)).toEqual(null);
  });

  test("undetected type", () => {
    expect(Sources.VO.SourceIcon.parse(mocks.sourceIconFileUndetected)).toEqual(null);
  });
});
