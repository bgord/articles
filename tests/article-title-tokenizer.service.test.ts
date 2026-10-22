/* cSpell:disable */
import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleTitleTokenizer", () => {
  test("happy path", () => {
    expect(Articles.Services.ArticleTitleTokenizer.tokenize(mocks.articleTitle)).toEqual(
      mocks.articleTitleTokens,
    );
  });

  test("lowercases and deduplicates", () => {
    const title = v.parse(Articles.VO.ArticleTitle, "Cat, CAT and cat");

    expect(Articles.Services.ArticleTitleTokenizer.tokenize(title)).toEqual([
      v.parse(Articles.VO.ArticleTitleToken, "cat"),
      v.parse(Articles.VO.ArticleTitleToken, "and"),
    ]);
  });

  test("skips one-letter and numeric words", () => {
    const title = v.parse(Articles.VO.ArticleTitle, "A 2026 x86 guide");

    expect(Articles.Services.ArticleTitleTokenizer.tokenize(title)).toEqual([
      v.parse(Articles.VO.ArticleTitleToken, "x86"),
      v.parse(Articles.VO.ArticleTitleToken, "guide"),
    ]);
  });

  test("non-ascii words", () => {
    const title = v.parse(Articles.VO.ArticleTitle, "Pieniądze rządzą światem");

    expect(Articles.Services.ArticleTitleTokenizer.tokenize(title)).toEqual([
      v.parse(Articles.VO.ArticleTitleToken, "pieniądze"),
      v.parse(Articles.VO.ArticleTitleToken, "rządzą"),
      v.parse(Articles.VO.ArticleTitleToken, "światem"),
    ]);
  });

  test("no title", () => {
    expect(Articles.Services.ArticleTitleTokenizer.tokenize(undefined)).toEqual([]);
  });
});
