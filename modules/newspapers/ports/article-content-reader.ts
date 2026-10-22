import type * as ArticlesVO from "+articles/value-objects";
import type { ReadableArticle } from "../services/newspaper-file";

export interface ArticleContentReaderPort {
  read(url: ArticlesVO.ArticleUrlValueType): Promise<ReadableArticle | null>;
}
