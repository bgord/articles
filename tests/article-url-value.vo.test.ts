import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleUrlValue", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleUrlValue, "https://example.com/article").success).toEqual(true);
  });

  test("happy path - http", () => {
    expect(v.safeParse(Articles.VO.ArticleUrlValue, "http://example.com/article").success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Articles.VO.ArticleUrlValue, "  https://example.com/article\n")).toEqual(
      v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"),
    );
  });

  test("happy path - params kept", () => {
    expect(v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article?id=1&utm_source=a")).toEqual(
      v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article?id=1&utm_source=a"),
    );
  });

  test("happy path - max length", () => {
    expect(
      v.safeParse(Articles.VO.ArticleUrlValue, `https://example.com/${"a".repeat(492)}`).success,
    ).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, null)).toThrow("article.url.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, 2024)).toThrow("article.url.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, "")).toThrow("article.url.invalid");
  });

  test("rejects not a url", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, "example")).toThrow("article.url.invalid");
  });

  test("rejects protocol - javascript", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, "javascript:alert(1)")).toThrow("article.url.invalid");
  });

  test("rejects protocol - file", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, "file:///etc/hosts")).toThrow("article.url.invalid");
  });

  test("rejects protocol - data", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, "data:text/html,<p></p>")).toThrow(
      "article.url.invalid",
    );
  });

  test("rejects protocol - ftp", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, "ftp://example.com/article")).toThrow(
      "article.url.invalid",
    );
  });

  test("rejects too long", () => {
    expect(() => v.parse(Articles.VO.ArticleUrlValue, `https://example.com/${"a".repeat(493)}`)).toThrow(
      "article.url.invalid",
    );
  });
});
