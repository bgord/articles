// cSpell:ignore linkedom
import type * as bg from "@bgord/bun";
import { parseHTML } from "linkedom";
import type * as Sources from "+sources";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export class SourceIconLinkDiscovererLinkedomAdapter implements Sources.Ports.SourceIconLinkDiscovererPort {
  static readonly ICON_SELECTOR = 'link[rel~="icon" i]';
  static readonly APPLE_TOUCH_ICON_SELECTOR = 'link[rel~="apple-touch-icon" i]';

  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlValueType): Promise<Sources.Ports.SourceIconLinks> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) return { icons: [], appleTouchIcons: [] };
    if (!response.headers.get("content-type")?.includes("text/html")) {
      return { icons: [], appleTouchIcons: [] };
    }

    const { document } = parseHTML(await response.text());

    const collect = (selector: string) => {
      const links: Array<string> = [];

      for (const element of document.querySelectorAll(selector)) {
        const href = element.getAttribute("href");

        if (href && URL.canParse(href, url)) links.push(new URL(href, url).toString());
      }

      return links;
    };

    return {
      icons: collect(SourceIconLinkDiscovererLinkedomAdapter.ICON_SELECTOR),
      appleTouchIcons: collect(SourceIconLinkDiscovererLinkedomAdapter.APPLE_TOUCH_ICON_SELECTOR),
    };
  }
}
