import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";
import type { SourceUrlPartsType } from "+sources/services/source-url-parts";
import type * as SourcesVO from "+sources/value-objects";

export type ArticleUrlPartsType = { full: VO.ArticleUrlValueType; host: VO.ArticleHostType; path: string };

export type ArticleListSource =
  | { type: VO.ArticleSourceTypeEnum.web }
  | {
      type: VO.ArticleSourceTypeEnum.rss;
      sourceId: SourcesVO.SourceIdType;
      url: SourceUrlPartsType;
      status: SourcesVO.SourceStatusEnum;
    };

export type ArticleListItem = {
  id: VO.ArticleIdType;
  url: ArticleUrlPartsType;
  kind: VO.ArticleKindEnum;
  commentsUrl: VO.ArticleUrlValueType | null;
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  readingTime: tools.IntegerPositiveType | null;
  source: ArticleListSource;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
};

export type ArticleUnreadListItem = ArticleListItem & {
  homepage: { url: string; host: string };
  actions: { sourceAdd: bg.ActionState };
};

export type ArticleUnreadPage = bg.Page<ArticleUnreadListItem, VO.ArticleUnreadCursorType>;

export type ArticleUnreadPageConfig = {
  cursor?: VO.ArticleUnreadCursorType;
  limit: tools.IntegerPositiveType;
};

export type ArticleListResponse = { data: ArticleUnreadPage; count: tools.IntegerNonNegativeType };

export interface ListUnreadArticles {
  execute(userId: Auth.VO.UserIdType, config: ArticleUnreadPageConfig): Promise<ArticleListResponse>;
}
