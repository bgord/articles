import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as ArticlesQueries from "+articles/queries";
import type * as ArticlesVO from "+articles/value-objects";
import type { SourceListItem } from "+sources/queries/list-sources";
import type * as VO from "+sources/value-objects";

export type SourceArticle<Source> = ArticlesQueries.ArticleListItem<Source> & {
  status: ArticlesVO.ArticleStatusEnum;
};

export type SourceArticleCursor = { createdAt: tools.TimestampValueType; id: ArticlesVO.ArticleIdType };

export type SourceArticlePage<Source> = bg.Page<SourceArticle<Source>, SourceArticleCursor>;

export type SourceArticlePageConfig = {
  cursor?: SourceArticleCursor;
  limit: tools.IntegerPositiveType;
};

export type SourceGetResponse<Source> = {
  data: SourceListItem;
  articles: SourceArticlePage<Source>;
  count: tools.IntegerNonNegativeType;
};

export interface GetSource<Source> {
  execute(
    userId: Auth.VO.UserIdType,
    sourceId: VO.SourceIdType,
    config: SourceArticlePageConfig,
  ): Promise<SourceGetResponse<Source> | null>;
}
