import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Sources from "+sources";

describe("SourceUrl", () => {
  test("happy path", () => {
    expect(v.safeParse(Sources.VO.SourceUrl, "https://example.com/feed.xml").success).toEqual(true);
  });

  test("happy path - http", () => {
    expect(v.safeParse(Sources.VO.SourceUrl, "http://example.com/feed.xml").success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Sources.VO.SourceUrl, "  https://example.com/feed.xml\n")).toEqual(
      v.parse(Sources.VO.SourceUrl, "https://example.com/feed.xml"),
    );
  });

  test("happy path - max length", () => {
    expect(v.safeParse(Sources.VO.SourceUrl, `https://example.com/${"a".repeat(236)}`).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, null)).toThrow("source.url.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, 2024)).toThrow("source.url.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "")).toThrow("source.url.invalid");
  });

  test("rejects not a url", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "example")).toThrow("source.url.invalid");
  });

  test("rejects protocol - javascript", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "javascript:alert(1)")).toThrow("source.url.invalid");
  });

  test("rejects protocol - file", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "file:///etc/hosts")).toThrow("source.url.invalid");
  });

  test("rejects protocol - data", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "data:text/xml,<rss></rss>")).toThrow("source.url.invalid");
  });

  test("rejects protocol - mailto", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "mailto:user@example.com")).toThrow("source.url.invalid");
  });

  test("rejects protocol - ftp", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "ftp://example.com/feed.xml")).toThrow("source.url.invalid");
  });

  test("rejects empty host", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, "https://www./feed")).toThrow("source.url.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Sources.VO.SourceUrl, `https://example.com/${"a".repeat(237)}`)).toThrow(
      "source.url.invalid",
    );
  });
});
