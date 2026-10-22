import { describe, expect, spyOn, test } from "bun:test";
import { ArticleContentReaderReadabilityAdapter } from "+infra/adapters/newspapers/article-content-reader-readability.adapter";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import * as mocks from "./mocks";

const adapter = new ArticleContentReaderReadabilityAdapter({
  WebPageFetcher: new WebPageFetcherBareAdapter(),
});

describe("ArticleContentReaderReadabilityAdapter", () => {
  test("happy path", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articlePageHtml, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(mocks.articlePageReadable);
  });

  test("happy path - without title", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articlePageHtmlWithoutTitle, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result?.title).toEqual(mocks.articleUrl.get());
  });

  test("not readable", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articlePageHtmlEmpty, { headers: mocks.htmlHeaders }),
    );

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });

  test("not html", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response(mocks.articlePageHtml, { headers: { "content-type": "application/pdf" } }),
    );

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });

  test("server error", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });

  test("fetch error", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.read(mocks.articleUrl.get());

    expect(result).toEqual(null);
  });
});
