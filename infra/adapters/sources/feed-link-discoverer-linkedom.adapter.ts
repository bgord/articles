// cSpell:ignore linkedom
import type * as bg from "@bgord/bun";
import { parseHTML } from "linkedom";
import type * as Sources from "+sources";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export class FeedLinkDiscovererLinkedomAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  static readonly SELECTOR = [
    'link[rel="alternate"][type="application/rss+xml"]',
    'link[rel="alternate"][type="application/atom+xml"]',
  ].join(", ");

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlValueType): Promise<ReadonlyArray<string>> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) return [];
    if (!response.headers.get("content-type")?.includes("text/html")) return [];

    const { document } = parseHTML(await response.text());

    const links: Array<string> = [];

    for (const element of document.querySelectorAll(FeedLinkDiscovererLinkedomAdapter.SELECTOR)) {
      const href = element.getAttribute("href");

      if (href && URL.canParse(href, url)) links.push(new URL(href, url).toString());
    }

    return links;
  }
}
