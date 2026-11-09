import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleUrl", () => {
  test("happy path", () => {
    expect(
      Articles.VO.ArticleUrl.fromString(
        "https://example.com/article?id=1&utm_source=a",
        new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
      ).get(),
    ).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article?id=1"));
  });

  test("happy path - all params", () => {
    expect(
      Articles.VO.ArticleUrl.fromString(
        "https://example.com/article?id=1&utm_source=a",
        new Articles.Services.ArticleUrlNormalizerAllParamsStrategy(),
      ).get(),
    ).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"));
  });

  test("happy path - trimmed", () => {
    expect(
      Articles.VO.ArticleUrl.fromString(
        "  https://example.com/article\n",
        new Articles.Services.ArticleUrlNormalizerAllParamsStrategy(),
      ).get(),
    ).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"));
  });

  test("happy path - fragment removed", () => {
    expect(
      Articles.VO.ArticleUrl.fromString(
        "https://example.com/article?id=1#comments",
        new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
      ).get(),
    ).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article?id=1"));
  });

  test("host", () => {
    expect(
      Articles.VO.ArticleUrl.fromString(
        "https://www.example.com/article",
        new Articles.Services.ArticleUrlNormalizerAllParamsStrategy(),
      ).host(),
    ).toEqual(v.parse(Articles.VO.ArticleHost, "example.com"));
  });

  test("host - subdomain", () => {
    expect(
      Articles.VO.ArticleUrl.fromString(
        "https://blog.www.example.com/article",
        new Articles.Services.ArticleUrlNormalizerAllParamsStrategy(),
      ).host(),
    ).toEqual(v.parse(Articles.VO.ArticleHost, "blog.www.example.com"));
  });

  test("path", () => {
    expect(
      Articles.VO.ArticleUrl.fromValue(
        v.parse(Articles.VO.ArticleUrlValue, "https://www.example.com/article?id=1"),
      ).path(),
    ).toEqual("/article?id=1");
  });

  test("origin", () => {
    expect(
      Articles.VO.ArticleUrl.fromValue(
        v.parse(Articles.VO.ArticleUrlValue, "https://www.example.com/article?id=1"),
      ).origin(),
    ).toEqual("https://www.example.com");
  });

  test("parts", () => {
    expect(
      Articles.VO.ArticleUrl.fromValue(
        v.parse(Articles.VO.ArticleUrlValue, "https://www.example.com/article?id=1"),
      ).parts(),
    ).toEqual({
      full: v.parse(Articles.VO.ArticleUrlValue, "https://www.example.com/article?id=1"),
      host: v.parse(Articles.VO.ArticleHost, "example.com"),
      path: "/article?id=1",
    });
  });

  test("rejects invalid", () => {
    expect(() =>
      Articles.VO.ArticleUrl.fromString(
        "example",
        new Articles.Services.ArticleUrlNormalizerAllParamsStrategy(),
      ),
    ).toThrow("article.url.invalid");
  });
});
