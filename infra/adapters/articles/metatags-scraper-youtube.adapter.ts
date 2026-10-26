// cSpell:ignore metatags oembed
import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import { ArticleTitleMax } from "+articles/value-objects/article-title.validation";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

const Oembed = v.object({ title: v.string() });

export class MetatagsScraperYoutubeAdapter implements Articles.Ports.MetatagsScraperPort {
  static readonly OEMBED = "https://www.youtube.com/oembed";

  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    const { hostname, pathname } = new URL(url.get());

    if (hostname.replace(/^www\./, "") !== "youtube.com" || pathname !== "/watch") return {};

    const response = await this.deps.WebPageFetcher.fetch(
      `${MetatagsScraperYoutubeAdapter.OEMBED}?url=${encodeURIComponent(url.get())}&format=json`,
    ).catch(() => null);

    if (!response?.ok) return {};

    const oembed = v.safeParse(Oembed, await response.json().catch(() => null));

    if (!oembed.success) return {};

    const title = v.safeParse(Articles.VO.ArticleTitle, oembed.output.title.trim().slice(0, ArticleTitleMax));

    return title.success ? { title: title.output } : {};
  }
}
