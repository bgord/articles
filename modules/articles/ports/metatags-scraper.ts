// cSpell:ignore metatags
import type * as VO from "+articles/value-objects";

export const MetatagsScraperError = { NotFound: "article.not.found", NotHtml: "article.not.html" };

export type MetatagsType = {
  title?: VO.ArticleTitleType;
  description?: VO.ArticleDescriptionType;
  readingTime?: VO.ArticleReadingTimeType;
};

export interface MetatagsScraperPort {
  scrape(url: VO.ArticleUrl): Promise<MetatagsType>;
}
