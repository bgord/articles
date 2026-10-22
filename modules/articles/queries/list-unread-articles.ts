import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleListItem = {
  id: VO.ArticleIdType;
  url: VO.ArticleUrlValueType;
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  source: VO.ArticleSourceTypeEnum;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
};

export type ArticleListResponse = { data: ReadonlyArray<ArticleListItem> };

export interface ListUnreadArticles {
  execute(userId: Auth.VO.UserIdType): Promise<ArticleListResponse>;
}
