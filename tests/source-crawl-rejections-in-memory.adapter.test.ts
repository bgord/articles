import { describe, expect, test } from "bun:test";
import { SourceCrawlRejectionsInMemoryAdapter } from "+infra/adapters/sources/source-crawl-rejections-in-memory.adapter";
import * as mocks from "./mocks";

describe("SourceCrawlRejectionsInMemoryAdapter", () => {
  test("happy path", async () => {
    const adapter = new SourceCrawlRejectionsInMemoryAdapter();
    await adapter.add(mocks.sourceId, mocks.sourceFeedItemUrl);

    const result = await adapter.has(mocks.sourceId, mocks.sourceFeedItemUrl);

    expect(result).toEqual(true);
  });

  test("not rejected", async () => {
    const adapter = new SourceCrawlRejectionsInMemoryAdapter();
    await adapter.add(mocks.sourceId, mocks.sourceFeedItemUrl);

    const result = await adapter.has(mocks.sourceId, mocks.sourceFeedItemAnotherUrl);

    expect(result).toEqual(false);
  });
});
