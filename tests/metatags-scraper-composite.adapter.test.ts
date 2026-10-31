// cSpell:ignore Oembed
import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { MetatagsScraperCompositeAdapter } from "+infra/adapters/articles/metatags-scraper-composite.adapter";
import { MetatagsScraperHtmlRewriterAdapter } from "+infra/adapters/articles/metatags-scraper-html-rewriter.adapter";
import { MetatagsScraperYoutubeAdapter } from "+infra/adapters/articles/metatags-scraper-youtube.adapter";
import * as mocks from "./mocks";

const WebPageFetcher = new bg.WebPageFetcherBareAdapter();

const adapter = new MetatagsScraperCompositeAdapter({
  inner: [
    new MetatagsScraperYoutubeAdapter({ WebPageFetcher }),
    new MetatagsScraperHtmlRewriterAdapter({ WebPageFetcher }),
  ],
});

describe("MetatagsScraperCompositeAdapter", () => {
  test("happy path", async () => {
    using fetch = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.articleYoutubeOembed));

    const result = await adapter.scrape(mocks.articleYoutubeVideoUrl);

    expect(result).toEqual({ title: mocks.articleTitle, kind: Articles.VO.ArticleKindEnum.video });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("happy path - fallback", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtml, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      kind: Articles.VO.ArticleKindEnum.article,
    });
  });

  test("happy path - without metatags", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articleHtmlWithoutMetatags, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.scrape(mocks.articleUrl);

    expect(result).toEqual({ kind: Articles.VO.ArticleKindEnum.article });
  });
});
