import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Sources from "+sources";

describe("SourceTitle", () => {
  test("happy path", () => {
    expect(v.safeParse(Sources.VO.SourceTitle, "Syntax").success).toEqual(true);
    expect(v.safeParse(Sources.VO.SourceTitle, "a".repeat(256)).success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Sources.VO.SourceTitle, "  Syntax\n")).toEqual(v.parse(Sources.VO.SourceTitle, "Syntax"));
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Sources.VO.SourceTitle, null)).toThrow("source.title.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Sources.VO.SourceTitle, 2024)).toThrow("source.title.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Sources.VO.SourceTitle, "")).toThrow("source.title.invalid");
  });

  test("rejects whitespace only", () => {
    expect(() => v.parse(Sources.VO.SourceTitle, " \n\t ")).toThrow("source.title.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Sources.VO.SourceTitle, "a".repeat(257))).toThrow("source.title.invalid");
  });
});
