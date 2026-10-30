import type * as ArticlesVO from "+articles/value-objects";
import type { NewspaperArticle } from "./newspaper-article";

export interface GetNewspaperArticles {
  execute(articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>): Promise<ReadonlyArray<NewspaperArticle>>;
}
