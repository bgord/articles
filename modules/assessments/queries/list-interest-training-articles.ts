import type * as tools from "@bgord/tools";
import type * as Articles from "+articles";
import type * as Auth from "+auth";

export type InterestTrainingArticle = {
  url: Articles.VO.ArticleUrlValueType;
  title: Articles.VO.ArticleTitleType | null;
  description: Articles.VO.ArticleDescriptionType | null;
  source: Articles.VO.ArticleSourceType;
  status: Articles.VO.ArticleStatusEnum;
  opened: boolean;
  addedAt: tools.TimestampValueType;
  decidedAt: tools.TimestampValueType;
};

export interface ListInterestTrainingArticles {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<InterestTrainingArticle>>;
}
