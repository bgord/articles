import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleDescription", () => {
  test("happy path", () => {
    expect(
      v.safeParse(Articles.VO.ArticleDescription, "Writing at the end of the world, from Iceland").success,
    ).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleDescription, "a".repeat(1024)).success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Articles.VO.ArticleDescription, "  Writing at the end of the world\n")).toEqual(
      v.parse(Articles.VO.ArticleDescription, "Writing at the end of the world"),
    );
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Articles.VO.ArticleDescription, null)).toThrow("article.description.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Articles.VO.ArticleDescription, 2024)).toThrow("article.description.type");
  });

  test("rejects empty", () => {
    expect(() => v.parse(Articles.VO.ArticleDescription, "")).toThrow("article.description.invalid");
  });

  test("rejects whitespace only", () => {
    expect(() => v.parse(Articles.VO.ArticleDescription, " \n\t ")).toThrow("article.description.invalid");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Articles.VO.ArticleDescription, "a".repeat(1025))).toThrow(
      "article.description.invalid",
    );
  });
});
