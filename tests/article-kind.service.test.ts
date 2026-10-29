// cSpell:ignore youtu
import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleKind", () => {
  test("happy path - youtube watch", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube watch without www", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeVideoUrlWithoutWww);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube shorts", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeShortsUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube live", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeLiveUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtu.be", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeShortUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.video);
  });

  test("happy path - youtube handle", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeHandleUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });

  test("happy path - youtube nested watch", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeNestedWatchUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });

  test("happy path - youtube watching", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleYoutubeWatchingUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });

  test("happy path - non-youtube watch", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleNonYoutubeWatchUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });

  test("happy path - article", () => {
    const result = Articles.Services.ArticleKind.from(mocks.articleUrl);

    expect(result).toEqual(Articles.VO.ArticleKindEnum.article);
  });
});
