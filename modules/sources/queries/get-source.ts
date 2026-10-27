import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as ArticlesVO from "+articles/value-objects";
import type { SourceListItem } from "+sources/queries/list-sources";
import type * as VO from "+sources/value-objects";

export type SourceArticle = {
  id: ArticlesVO.ArticleIdType;
  url: ArticlesVO.ArticleUrlValueType;
  title: ArticlesVO.ArticleTitleType | null;
  status: ArticlesVO.ArticleStatusEnum;
  createdAt: tools.TimestampValueType;
};

export type SourceArticlePage = bg.Page<SourceArticle, VO.SourceArticleCursorType>;

export type SourceArticlePageConfig = {
  cursor?: VO.SourceArticleCursorType;
  limit: tools.IntegerPositiveType;
};

export type SourceGetResponse = {
  data: SourceListItem;
  articles: SourceArticlePage;
  count: tools.IntegerNonNegativeType;
};

export interface GetSource {
  execute(
    userId: Auth.VO.UserIdType,
    sourceId: VO.SourceIdType,
    config: SourceArticlePageConfig,
  ): Promise<SourceGetResponse | null>;
}
