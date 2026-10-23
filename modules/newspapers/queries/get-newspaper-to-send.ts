import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as ArticlesVO from "+articles/value-objects";
import type * as VO from "+newspapers/value-objects";

export type NewspaperToSendArticle = {
  articleId: ArticlesVO.ArticleIdType;
  url: ArticlesVO.ArticleUrlValueType;
  readingTime: ArticlesVO.ArticleReadingTimeType | null;
};

export type NewspaperToSend = {
  userId: Auth.VO.UserIdType;
  createdAt: tools.TimestampValueType;
  articles: ReadonlyArray<NewspaperToSendArticle>;
};

export interface GetNewspaperToSend {
  execute(newspaperId: VO.NewspaperIdType): Promise<NewspaperToSend | null>;
}
