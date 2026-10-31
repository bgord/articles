// cSpell:ignore oembed
import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { MetatagsScraperYoutubeAdapter } from "+infra/adapters/articles/metatags-scraper-youtube.adapter";
import * as mocks from "./mocks";

const adapter = new MetatagsScraperYoutubeAdapter({ WebPageFetcher: new bg.WebPageFetcherBareAdapter() });

describe("MetatagsScraperYoutubeAdapter", () => {
  test("happy path", async () => {
    using fetch = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembed));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.video });
    expect(fetch).toHaveBeenCalledWith(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(mocks.articleYoutubeVideoUrl.get())}&format=json`,
      undefined,
    );
  });

  test("happy path - without www", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembed));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrlWithoutWww);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.video });
  });

  test("happy path - shorts", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembed));

    const result = await adapter.scrape(mocks.articleYoutubeShortsUrl);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.video });
  });

  test("happy path - not a video type", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembedNotVideo));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.article });
  });

  test("title too long", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembedLongTitle));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.video });
  });

  test("blank title", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembedBlankTitle));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.video });
  });

  test("oembed invalid", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembedInvalid));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });

  test("oembed not json", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(mocks.articleHtml));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });

  test("oembed server error", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 404 }));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });

  test("oembed fetch error", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });

  test("not a video", async () => {
    using fetch = spyOn(global, "fetch");

    const result = await adapter.scrape(mocks.articleYoutubeHandleUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
    expect(fetch).not.toHaveBeenCalled();
  });

  test("other host", async () => {
    using fetch = spyOn(global, "fetch");

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
    expect(fetch).not.toHaveBeenCalled();
  });
});
