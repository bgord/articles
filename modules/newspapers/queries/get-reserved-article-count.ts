import type * as tools from "@bgord/tools";
import type * as ArticlesVO from "+articles/value-objects";

export interface GetReservedArticleCount {
  execute(
    articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>,
    since: tools.Timestamp,
  ): Promise<tools.IntegerNonNegativeType>;
}
