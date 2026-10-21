import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleTitle", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleTitle, "Autumn comfort cat photos").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleTitle, "a".repeat(256)).success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Articles.VO.ArticleTitle, "  Autumn comfort cat photos\n")).toEqual(
      v.parse(Articles.VO.ArticleTitle, "Autumn comfort cat photos"),
    );
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Articles.VO.ArticleTitle, null)).toThrow("article.title.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Articles.VO.ArticleTitle, 2024)).toThrow("article.title.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Articles.VO.ArticleTitle, "")).toThrow("article.title.invalid");
  });

  test("rejects whitespace only", () => {
    expect(() => v.parse(Articles.VO.ArticleTitle, " \n\t ")).toThrow("article.title.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Articles.VO.ArticleTitle, "a".repeat(257))).toThrow("article.title.invalid");
  });
});
