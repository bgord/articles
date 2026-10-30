import type * as tools from "@bgord/tools";
import type * as ArticlesVO from "+articles/value-objects";

export type NewspaperArticle = {
  articleId: ArticlesVO.ArticleIdType;
  url: ArticlesVO.ArticleUrlValueType;
  readingTime: tools.IntegerPositiveType | null;
};
