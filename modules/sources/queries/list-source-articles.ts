import type * as tools from "@bgord/tools";
import type * as ArticlesVO from "+articles/value-objects";
import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export type SourceArticleListItem = {
  id: ArticlesVO.ArticleIdType;
  url: ArticlesVO.ArticleUrlValueType;
  title: ArticlesVO.ArticleTitleType | null;
  status: ArticlesVO.ArticleStatusEnum;
  createdAt: tools.TimestampValueType;
};

export type SourceArticleListResponse = { data: ReadonlyArray<SourceArticleListItem> };

export interface ListSourceArticles {
  execute(userId: Auth.VO.UserIdType, sourceId: VO.SourceIdType): Promise<SourceArticleListResponse>;
}
