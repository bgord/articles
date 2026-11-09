import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { ArticleOpenUrlsType } from "+articles/services/article-open-urls";
import type * as VO from "+articles/value-objects";

export type ArticleListItem<Source> = {
  id: VO.ArticleIdType;
  url: VO.ArticleUrlPartsType;
  open: ArticleOpenUrlsType;
  kind: VO.ArticleKindEnum;
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  readingTime: tools.IntegerPositiveType | null;
  source: Source;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
};

export type ArticleUnreadListItem<Source> = ArticleListItem<Source> & {
  updatedAt: tools.TimestampValueType;
  actions: { sourceAdd: bg.ActionState; newspaperAdd: bg.ActionState };
};

export type ArticleUnreadPage<Source> = bg.Page<ArticleUnreadListItem<Source>, VO.ArticleUnreadCursorType>;

export type ArticleUnreadPageConfig = {
  cursor?: VO.ArticleUnreadCursorType;
  limit: tools.IntegerPositiveType;
};

export type ArticleListResponse<Source> = {
  data: ArticleUnreadPage<Source>;
  count: tools.IntegerNonNegativeType;
};

export interface ListUnreadArticles<Source> {
  execute(userId: Auth.VO.UserIdType, config: ArticleUnreadPageConfig): Promise<ArticleListResponse<Source>>;
}
