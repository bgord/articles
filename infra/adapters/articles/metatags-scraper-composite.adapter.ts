// cSpell:ignore metatags
import * as Articles from "+articles";

type Dependencies = { inner: ReadonlyArray<Articles.Ports.MetatagsScraperPort> };

export class MetatagsScraperCompositeAdapter implements Articles.Ports.MetatagsScraperPort {
  constructor(private readonly deps: Dependencies) {}

  async scrape(url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    let metatags: Articles.Ports.MetatagsType = { kind: Articles.VO.ArticleKindEnum.article };

    for (const scraper of this.deps.inner) {
      metatags = await scraper.scrape(url);

      if (metatags.title !== undefined) return metatags;
    }

    return metatags;
  }
}
