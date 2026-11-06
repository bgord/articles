import type * as bg from "@bgord/bun";
import type * as Sources from "+sources";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export class SourceIconLinkDiscovererHtmlRewriterAdapter
  implements Sources.Ports.SourceIconLinkDiscovererPort
{
  static readonly ICON_SELECTOR = 'link[rel~="icon" i]';
  static readonly APPLE_TOUCH_ICON_SELECTOR = 'link[rel~="apple-touch-icon" i]';

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlType): Promise<Sources.Ports.SourceIconLinks> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) return { icons: [], appleTouchIcons: [] };
    if (!response.headers.get("content-type")?.includes("text/html")) {
      return { icons: [], appleTouchIcons: [] };
    }

    const icons: Array<string> = [];
    const appleTouchIcons: Array<string> = [];

    await new HTMLRewriter()
      .on(SourceIconLinkDiscovererHtmlRewriterAdapter.ICON_SELECTOR, this.collect(icons, url))
      .on(
        SourceIconLinkDiscovererHtmlRewriterAdapter.APPLE_TOUCH_ICON_SELECTOR,
        this.collect(appleTouchIcons, url),
      )
      .transform(response)
      .arrayBuffer();

    return { icons, appleTouchIcons };
  }

  private collect(
    links: Array<string>,
    url: Sources.VO.SourceUrlType,
  ): HTMLRewriterTypes.HTMLRewriterElementContentHandlers {
    return {
      element(element) {
        const href = element.getAttribute("href");

        if (href && URL.canParse(href, url)) links.push(new URL(href, url).toString());
      },
    };
  }
}
