import type * as ArticlesVO from "+articles/value-objects";

export type ReadableArticle = { title: string; html: string };

export interface ArticleContentReaderPort {
  read(url: ArticlesVO.ArticleUrlValueType): Promise<ReadableArticle | null>;
}
