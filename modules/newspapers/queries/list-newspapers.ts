import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as ArticlesVO from "+articles/value-objects";
import type * as VO from "+newspapers/value-objects";

export type NewspaperListArticle = {
  id: ArticlesVO.ArticleIdType;
  url: ArticlesVO.ArticleUrlValueType;
  title: ArticlesVO.ArticleTitleType | null;
  status: ArticlesVO.ArticleStatusEnum;
};

export type NewspaperListItem = {
  id: VO.NewspaperIdType;
  status: VO.NewspaperStatusEnum;
  createdAt: tools.TimestampValueType;
  articles: ReadonlyArray<NewspaperListArticle>;
};

export type NewspaperListResponse = { data: ReadonlyArray<NewspaperListItem> };

export interface ListNewspapers {
  execute(userId: Auth.VO.UserIdType): Promise<NewspaperListResponse>;
}
