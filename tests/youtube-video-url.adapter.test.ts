// cSpell:ignore youtu
import { describe, expect, test } from "bun:test";
import { YoutubeVideoUrl } from "+infra/adapters/articles/youtube-video-url";
import * as mocks from "./mocks";

describe("YoutubeVideoUrl", () => {
  test("happy path - youtube watch", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual(true);
  });

  test("happy path - youtube watch without www", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeVideoUrlWithoutWww);

    expect(result).toEqual(true);
  });

  test("happy path - youtube shorts", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeShortsUrl);

    expect(result).toEqual(true);
  });

  test("happy path - youtube live", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeLiveUrl);

    expect(result).toEqual(true);
  });

  test("happy path - youtu.be", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeShortUrl);

    expect(result).toEqual(true);
  });

  test("happy path - youtube handle", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeHandleUrl);

    expect(result).toEqual(false);
  });

  test("happy path - youtube nested watch", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeNestedWatchUrl);

    expect(result).toEqual(false);
  });

  test("happy path - youtube watching", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleYoutubeWatchingUrl);

    expect(result).toEqual(false);
  });

  test("happy path - non-youtube watch", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleNonYoutubeWatchUrl);

    expect(result).toEqual(false);
  });

  test("happy path - article", () => {
    const result = YoutubeVideoUrl.matches(mocks.articleUrl);

    expect(result).toEqual(false);
  });
});
