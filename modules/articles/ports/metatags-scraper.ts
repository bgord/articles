// cSpell:ignore metatags
import type * as tools from "@bgord/tools";
import type * as VO from "+articles/value-objects";

export const MetatagsScraperError = { NotFound: "article.not.found", NotHtml: "article.not.html" };

export type MetatagsType = {
  title?: VO.ArticleTitleType;
  description?: VO.ArticleDescriptionType;
  readingTime?: tools.IntegerPositiveType;
  kind?: VO.ArticleKindEnum;
};

export interface MetatagsScraperPort {
  scrape(url: VO.ArticleUrl): Promise<MetatagsType>;
}
