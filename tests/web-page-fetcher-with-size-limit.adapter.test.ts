import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import { WebPageFetcherWithSizeLimitAdapter } from "+infra/adapters/system/web-page-fetcher-with-size-limit.adapter";
import * as mocks from "./mocks";

const adapter = new WebPageFetcherWithSizeLimitAdapter(
  { max: tools.Size.fromBytes(4) },
  { inner: new WebPageFetcherBareAdapter() },
);

describe("WebPageFetcherWithSizeLimitAdapter", () => {
  test("happy path", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(new Blob(["abcd"]).stream()));

    const response = await adapter.fetch(mocks.sourceUrl);

    expect(await response.text()).toEqual("abcd");
  });

  test("content length too large", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(
      new Response("abcde", { headers: { "content-length": "5" } }),
    );

    await expect(() => adapter.fetch(mocks.sourceUrl)).toThrow("web.page.fetcher.too.large");
  });

  test("body too large", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(new Blob(["abcde"]).stream()));

    const response = await adapter.fetch(mocks.sourceUrl);

    await expect(() => response.text()).toThrow("web.page.fetcher.too.large");
  });
});
