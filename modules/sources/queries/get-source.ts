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

export type SourceCounts = {
  kept: tools.IntegerNonNegativeType;
  considered: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export type SourceGetItem = SourceListItem & { counts: SourceCounts };

export type SourceGetResponse = {
  data: SourceGetItem;
  articles: ReadonlyArray<SourceArticle>;
};

export interface GetSource {
  execute(userId: Auth.VO.UserIdType, sourceId: VO.SourceIdType): Promise<SourceGetResponse | null>;
}
