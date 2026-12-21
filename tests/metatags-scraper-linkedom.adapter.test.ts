import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import { MetatagsScraperLinkedomAdapter } from "+infra/adapters/articles/metatags-scraper-linkedom.adapter";
import * as mocks from "./mocks";

describe("MetatagsScraperLinkedomAdapter", () => {
  test("happy path", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtml, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - video", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlVideo, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.video });
  });

  test("happy path - without metatags", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlWithoutMetatags, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: undefined,
      description: undefined,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - without open graph", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlWithoutOpenGraph, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - without open graph - multiline title", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlWithoutOpenGraphMultilineTitle, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.article });
  });

  test("happy path - without open graph - svg title", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlWithoutOpenGraphSvgTitle, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: undefined,
      description: undefined,
      readingTime: mocks.articleReadingTime,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - open graph precedence", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlOpenGraphAndFallbacks, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - blank metatags", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlBlankMetatags, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: undefined,
      description: undefined,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - reading time", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtml, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "Autumn cats | Example"),
      description: undefined,
      readingTime: mocks.articleReadingTime,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - unreadable content", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlWithoutBody, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: undefined,
      description: undefined,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - clipped", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlLongMetatags, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "a".repeat(256)),
      description: v.parse(Articles.VO.ArticleDescription, "b".repeat(1024)),
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - html entities decoded", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlEncodedMetatags, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "Cats & dogs"),
      description: v.parse(Articles.VO.ArticleDescription, 'It\'s "fine"'),
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - named and out of range entities decoded", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articleHtmlNamedAndOutOfRangeEntities, { headers: mocks.htmlHeaders }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "© 2026 — �"),
      description: undefined,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("not found", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 404 }));
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    await expect(async () => adapter.scrape(mocks.articleUrl)).toThrow("article.not.found");
  });

  test("not html", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response("{}", { headers: { "content-type": "application/json" } }),
    );
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    await expect(async () => adapter.scrape(mocks.articleUrl)).toThrow("article.not.html");
  });

  test("server error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 }));
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });

  test("fetch error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherBareAdapter();
    const adapter = new MetatagsScraperLinkedomAdapter({ WebPageFetcher });
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });
});
