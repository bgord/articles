import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleOpenUrls", () => {
  test("happy path", () => {
    const url = Articles.VO.ArticleUrl.fromValue(
      v.parse(Articles.VO.ArticleUrlValue, "https://x.com/user/status/1"),
    );

    const result = Articles.Services.ArticleOpenUrls.for(url, mocks.articleCommentsUrl);

    expect(result).toEqual({
      article: v.parse(Articles.VO.ArticleUrlValue, "https://xxcancel.com/user/status/1"),
      homepage: v.parse(Articles.VO.ArticleUrlValue, "https://x.com"),
      comments: mocks.articleCommentsUrl,
    });
  });

  test("happy path - no comments", () => {
    const url = Articles.VO.ArticleUrl.fromValue(
      v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"),
    );

    const result = Articles.Services.ArticleOpenUrls.for(url, null);

    expect(result).toEqual({
      article: v.parse(Articles.VO.ArticleUrlValue, "https://example.com/article"),
      homepage: v.parse(Articles.VO.ArticleUrlValue, "https://example.com"),
      comments: null,
    });
  });
});
