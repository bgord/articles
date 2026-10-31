// cSpell:ignore metatags
import * as Articles from "+articles";

export class MetatagsScraperNoopAdapter implements Articles.Ports.MetatagsScraperPort {
  async scrape(_url: Articles.VO.ArticleUrl): Promise<Articles.Ports.MetatagsType> {
    return { kind: Articles.VO.ArticleKindEnum.article };
  }
}
