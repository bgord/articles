import type * as ArticlesVO from "+articles/value-objects";
import type { NewspaperToSendArticle } from "./get-newspaper-to-send";

export interface GetNewspaperArticles {
  execute(
    articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>,
  ): Promise<ReadonlyArray<NewspaperToSendArticle>>;
}
