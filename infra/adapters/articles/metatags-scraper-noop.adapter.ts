// cSpell:ignore metatags
import type * as Articles from "+articles";

export class MetatagsScraperNoopAdapter implements Articles.Ports.MetatagsScraperPort {
  async scrape(_url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    return {};
  }
}
