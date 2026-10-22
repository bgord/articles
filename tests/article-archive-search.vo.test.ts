import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleArchiveSearch", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleArchiveSearch, "cat").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleArchiveSearch, "a".repeat(512)).success).toEqual(true);
  });

  test("happy path - trimmed", () => {
    expect(v.parse(Articles.VO.ArticleArchiveSearch, "  comfort\n")).toEqual(
      v.parse(Articles.VO.ArticleArchiveSearch, "comfort"),
    );
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveSearch, null)).toThrow("article.archive.search.type");
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveSearch, 2024)).toThrow("article.archive.search.type");
  });

  test("rejects too short", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveSearch, "ca")).toThrow("article.archive.search.invalid");
  });

  test("rejects too short after trim", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveSearch, "  ca  ")).toThrow(
      "article.archive.search.invalid",
    );
  });

  test("rejects too long", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveSearch, "a".repeat(513))).toThrow(
      "article.archive.search.invalid",
    );
  });
});
