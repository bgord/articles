import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";
import type * as SourcesVO from "+sources/value-objects";

export type ArticleListSource =
  | { type: VO.ArticleSourceTypeEnum.web }
  | { type: VO.ArticleSourceTypeEnum.rss; sourceId: SourcesVO.SourceIdType; url: SourcesVO.SourceUrlType };

export type ArticleListItem = {
  id: VO.ArticleIdType;
  url: VO.ArticleUrlValueType;
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  source: ArticleListSource;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
};

export type ArticleUnreadListItem = ArticleListItem & {
  readingTime: VO.ArticleReadingTimeType | null;
  actions: { sourceAdd: bg.ActionState };
};

export type ArticleListResponse = { data: ReadonlyArray<ArticleUnreadListItem> };

export interface ListUnreadArticles {
  execute(userId: Auth.VO.UserIdType): Promise<ArticleListResponse>;
}
