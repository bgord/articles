import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { ArticleContentReaderReadabilityAdapter } from "+infra/adapters/newspapers/article-content-reader-readability.adapter";
import * as mocks from "./mocks";

describe("ArticleContentReaderReadabilityAdapter", () => {
  test("happy path", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtml, { headers: mocks.htmlHeaders }),
    );
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(mocks.articlePageReadable);
  });

  test("happy path - relative links", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtmlRelativeLinks, { headers: mocks.htmlHeaders }),
    );
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(mocks.articlePageReadableAbsoluteLinks);
  });

  test("happy path - relative links with base", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtmlRelativeLinksWithBase, { headers: mocks.htmlHeaders }),
    );
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(mocks.articlePageReadableAbsoluteLinksWithBase);
  });

  test("happy path - without title", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtmlWithoutTitle, { headers: mocks.htmlHeaders }),
    );
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result?.title).toEqual(mocks.articleUrl.get());
  });

  test("not readable", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtmlEmpty, { headers: mocks.htmlHeaders }),
    );
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });

  test("not html", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.articlePageHtml, { headers: { "content-type": "application/pdf" } }),
    );
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });

  test("server error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 }));
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });

  test("fetch error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(Response.json({}));
    const adapter = new ArticleContentReaderReadabilityAdapter({ WebPageFetcher });
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });
});
