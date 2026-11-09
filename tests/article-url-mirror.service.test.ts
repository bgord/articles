import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleUrlMirror", () => {
  test("x.com", () => {
    const url = Articles.VO.ArticleUrl.fromValue(
      v.parse(Articles.VO.ArticleUrlValue, "https://x.com/user/status/1?s=20"),
    );

    const result = Articles.Services.ArticleUrlMirror.for(url);

    expect(result).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://xxcancel.com/user/status/1?s=20"));
  });

  test("www.x.com", () => {
    const url = Articles.VO.ArticleUrl.fromValue(
      v.parse(Articles.VO.ArticleUrlValue, "https://www.x.com/user/status/1"),
    );

    const result = Articles.Services.ArticleUrlMirror.for(url);

    expect(result).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://xxcancel.com/user/status/1"));
  });

  test("twitter.com", () => {
    const url = Articles.VO.ArticleUrl.fromValue(
      v.parse(Articles.VO.ArticleUrlValue, "https://twitter.com/user/status/1"),
    );

    const result = Articles.Services.ArticleUrlMirror.for(url);

    expect(result).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://xxcancel.com/user/status/1"));
  });

  test("no mirror", () => {
    const url = Articles.VO.ArticleUrl.fromValue(
      v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"),
    );

    const result = Articles.Services.ArticleUrlMirror.for(url);

    expect(result).toEqual(v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"));
  });
});
