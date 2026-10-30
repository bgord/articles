import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleListItem<Source> = {
  id: VO.ArticleIdType;
  url: VO.ArticleUrlPartsType;
  kind: VO.ArticleKindEnum;
  commentsUrl: VO.ArticleUrlValueType | null;
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  readingTime: tools.IntegerPositiveType | null;
  source: Source;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
};

export type ArticleUnreadListItem<Source> = ArticleListItem<Source> & {
  homepage: { url: string };
  actions: { sourceAdd: bg.ActionState; newspaperAdd: bg.ActionState };
};

export type ArticleUnreadCursor = { createdAt: tools.TimestampValueType; id: VO.ArticleIdType };

export type ArticleUnreadPage<Source> = bg.Page<ArticleUnreadListItem<Source>, ArticleUnreadCursor>;

export type ArticleUnreadPageConfig = {
  cursor?: ArticleUnreadCursor;
  limit: tools.IntegerPositiveType;
};

export type ArticleListResponse<Source> = {
  data: ArticleUnreadPage<Source>;
  count: tools.IntegerNonNegativeType;
};

export interface ListUnreadArticles<Source> {
  execute(userId: Auth.VO.UserIdType, config: ArticleUnreadPageConfig): Promise<ArticleListResponse<Source>>;
}
