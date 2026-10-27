// cSpell:ignore youtu
import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleKind", () => {
  test("happy path - youtube watch", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeVideoUrl.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube watch without www", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeVideoUrlWithoutWww.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube shorts", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeShortsUrl.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube live", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeLiveUrl.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtu.be", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeShortUrl.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube handle", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeHandleUrl.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });

  test("happy path - article", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleUrl.get());

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });
});
