import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { WebPageFetcherBareAdapter } from "+infra/adapters/system/web-page-fetcher-bare.adapter";
import { WebPageFetcherWithTimeoutAdapter } from "+infra/adapters/system/web-page-fetcher-with-timeout.adapter";
import * as mocks from "./mocks";

const adapter = new WebPageFetcherWithTimeoutAdapter(
  { timeout: tools.Duration.Ms(10) },
  { TimeoutCancellableRunner: new bg.TimeoutCancellableRunnerBare(), inner: new WebPageFetcherBareAdapter() },
);

describe("WebPageFetcherWithTimeoutAdapter", () => {
  test("happy path", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response("abcd", { status: 404 }));

    const response = await adapter.fetch(mocks.sourceUrl);

    expect(response.status).toEqual(404);
    expect(await response.text()).toEqual("abcd");
  });

  test("body timeout", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(new ReadableStream()));

    await expect(() => adapter.fetch(mocks.sourceUrl)).toThrow("timeout.cancellable.exceeded");
  });
});
