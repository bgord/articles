/* cSpell:disable */
import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleTitleToken", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleTitleToken, "kubernetes").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleTitleToken, "x86").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleTitleToken, "pieniądze").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleTitleToken, "a".repeat(64)).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Articles.VO.ArticleTitleToken, null)).toThrow("article.title.token.type");
  });

  test("rejects too short", () => {
    expect(() => v.parse(Articles.VO.ArticleTitleToken, "a")).toThrow("article.title.token.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Articles.VO.ArticleTitleToken, "a".repeat(65))).toThrow(
      "article.title.token.invalid",
    );
  });

  test("rejects uppercase", () => {
    expect(() => v.parse(Articles.VO.ArticleTitleToken, "Tesla")).toThrow("article.title.token.invalid");
    expect(() => v.parse(Articles.VO.ArticleTitleToken, "Świat")).toThrow("article.title.token.invalid");
  });

  test("rejects whitespace", () => {
    expect(() => v.parse(Articles.VO.ArticleTitleToken, "John Doe")).toThrow("article.title.token.invalid");
  });

  test("rejects numeric", () => {
    expect(() => v.parse(Articles.VO.ArticleTitleToken, "2024")).toThrow("article.title.token.invalid");
  });
});
