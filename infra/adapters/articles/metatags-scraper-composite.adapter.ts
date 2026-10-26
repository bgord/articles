// cSpell:ignore metatags
import type * as Articles from "+articles";

type Dependencies = { inner: ReadonlyArray<Articles.Ports.MetatagsScraperPort> };

export class MetatagsScraperCompositeAdapter implements Articles.Ports.MetatagsScraperPort {
  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    for (const scraper of this.deps.inner) {
      const metatags = await scraper.scrape(url);

      if (Object.values(metatags).some((value) => value !== undefined)) return metatags;
    }

    return {};
  }
}
