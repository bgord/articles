// cSpell:ignore linkedom
import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { SourceIconLinkDiscovererLinkedomAdapter } from "+infra/adapters/sources/source-icon-link-discoverer-linkedom.adapter";
import * as mocks from "./mocks";

describe("SourceIconLinkDiscovererLinkedomAdapter", () => {
  test("happy path", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceIconPageHtml, { headers: mocks.htmlHeaders }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconPageLinks);
  });

  test("happy path - uppercase rel", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceIconPageHtmlUppercaseRel, { headers: mocks.htmlHeaders }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksIcon);
  });

  test("happy path - invalid href skipped", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceIconPageHtmlInvalidHref, { headers: mocks.htmlHeaders }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksIcon);
  });

  test("happy path - encoded href", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceIconPageHtmlEncodedHref, { headers: mocks.htmlHeaders }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksIconWithQuery);
  });

  test("happy path - without links", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourcePageHtmlWithoutLinks, { headers: mocks.htmlHeaders }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksEmpty);
  });

  test("not html", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceIconPageHtml, { headers: { "content-type": "text/plain" } }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksEmpty);
  });

  test("server error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(
      new Response(mocks.sourceIconPageHtml, { status: 500, headers: mocks.htmlHeaders }),
    );
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksEmpty);
  });

  test("fetch error", async () => {
    const WebPageFetcher = new bg.WebPageFetcherNoopAdapter(new Response(null, { status: 500 }));
    const adapter = new SourceIconLinkDiscovererLinkedomAdapter({ WebPageFetcher });
    using _ = spyOn(WebPageFetcher, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.discover(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconLinksEmpty);
  });
});
