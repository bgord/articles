import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Sources from "+sources";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export class FeedLinkDiscovererHtmlRewriterAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  static readonly TIMEOUT = tools.Duration.Seconds(5);

  static readonly SELECTOR = [
    'link[rel="alternate"][type="application/rss+xml"]',
    'link[rel="alternate"][type="application/atom+xml"]',
  ].join(", ");

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<string>> {
    const response = await this.fetch(url);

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

  private async fetch(url: Sources.VO.SourceUrlType): Promise<Response | null> {
    try {
      return await this.deps.TimeoutRunner.run(fetch(url), FeedLinkDiscovererHtmlRewriterAdapter.TIMEOUT);
    } catch {
      return null;
    }
  }
}
