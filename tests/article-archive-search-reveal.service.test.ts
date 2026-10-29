import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleArchiveSearchReveal", () => {
  test("happy path - description", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from(
      { title: mocks.articleTitle, description: mocks.articleDescription, url: mocks.articleUrl },
      mocks.articleArchiveSearchDescription,
    );

    expect(result).toEqual(Articles.VO.ArticleArchiveSearchRevealEnum.description);
  });

  test("happy path - url", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from(
      { title: mocks.articleTitle, description: mocks.articleDescription, url: mocks.articleUrl },
      mocks.articleArchiveSearchUrl,
    );

    expect(result).toEqual(Articles.VO.ArticleArchiveSearchRevealEnum.url);
  });

  test("happy path - url without description", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from(
      { title: mocks.articleTitle, description: null, url: mocks.articleUrl },
      mocks.articleArchiveSearchUrl,
    );

    expect(result).toEqual(Articles.VO.ArticleArchiveSearchRevealEnum.url);
  });

  test("title", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from(
      { title: mocks.articleTitle, description: mocks.articleDescription, url: mocks.articleUrl },
      mocks.articleArchiveSearch,
    );

    expect(result).toEqual(null);
  });

  test("no match", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from(
      { title: mocks.articleTitle, description: mocks.articleDescription, url: mocks.articleUrl },
      mocks.articleArchiveSearchUnmatched,
    );

    expect(result).toEqual(null);
  });

  test("url without title", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from(
      { title: null, description: mocks.articleDescription, url: mocks.articleUrl },
      mocks.articleArchiveSearchUrl,
    );

    expect(result).toEqual(null);
  });

  test("no search", () => {
    const result = Articles.Services.ArticleArchiveSearchReveal.from({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      url: mocks.articleUrl,
    });

    expect(result).toEqual(null);
  });
});
