import type * as Sources from "+sources";
import type * as System from "+system";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export class FeedLinkDiscovererHtmlRewriterAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  static readonly SELECTOR = [
    'link[rel="alternate"][type="application/rss+xml"]',
    'link[rel="alternate"][type="application/atom+xml"]',
  ].join(", ");

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<string>> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) return [];
    if (!response.headers.get("content-type")?.includes("text/html")) return [];

    const links: Array<string> = [];

    await new HTMLRewriter()
      .on(FeedLinkDiscovererHtmlRewriterAdapter.SELECTOR, {
        element(element) {
          const href = element.getAttribute("href");

          if (href && URL.canParse(href, url)) links.push(new URL(href, url).toString());
        },
      })
      .transform(response)
      .arrayBuffer();

    return links;
  }
}
