import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Sources from "+sources";

describe("SourceIconUrl", () => {
  test("happy path", () => {
    expect(v.safeParse(Sources.VO.SourceIconUrl, "https://example.com/icon.png").success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Sources.VO.SourceIconUrl, "  https://example.com/icon.png\n")).toEqual(
      v.parse(Sources.VO.SourceIconUrl, "https://example.com/icon.png"),
    );
  });

  test("rejects non-string", () => {
    expect(() => v.parse(Sources.VO.SourceIconUrl, null)).toThrow("source.url.type");
  });

  test("rejects what SourceUrlValue rejects", () => {
    expect(() => v.parse(Sources.VO.SourceIconUrl, "file:///etc/hosts")).toThrow("source.url.invalid");
  });
});
