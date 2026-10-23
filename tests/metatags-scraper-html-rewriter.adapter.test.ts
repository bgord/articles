import { describe, expect, spyOn, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";
import { MetatagsScraperHtmlRewriterAdapter } from "+infra/adapters/articles/metatags-scraper-html-rewriter.adapter";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import * as mocks from "./mocks";

const adapter = new MetatagsScraperHtmlRewriterAdapter({ WebPageFetcher: new WebPageFetcherBareAdapter() });

describe("MetatagsScraperHtmlRewriterAdapter", () => {
  test("happy path", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtml, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ title: mocks.articleTitle, description: mocks.articleDescription });
  });

  test("happy path - without metatags", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtmlWithoutMetatags, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ title: undefined, description: undefined });
  });

  test("happy path - blank metatags", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtmlBlankMetatags, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ title: undefined, description: undefined });
  });

  test("happy path - reading time", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articlePageHtml, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: undefined,
      description: undefined,
      readingTime: mocks.articleReadingTime,
    });
  });

  test("happy path - clipped", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtmlLongMetatags, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "a".repeat(256)),
      description: v.parse(Articles.VO.ArticleDescription, "b".repeat(1024)),
    });
  });

  test("happy path - html entities decoded", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtmlEncodedMetatags, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "Cats & dogs"),
      description: v.parse(Articles.VO.ArticleDescription, 'It\'s "fine"'),
    });
  });

  test("happy path - named and out of range entities decoded", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtmlNamedAndOutOfRangeEntities, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: v.parse(Articles.VO.ArticleTitle, "© 2026 — �"),
      description: undefined,
    });
  });

  test("not found", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 404 }));

    await expect(() => adapter.scrape(mocks.articleUrl)).toThrow("article.not.found");
  });

  test("not html", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response("{}", { headers: { "content-type": "application/json" } }),
    );

    await expect(() => adapter.scrape(mocks.articleUrl)).toThrow("article.not.html");
  });

  test("server error", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({});
  });

  test("fetch error", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({});
  });
});
