import type * as Articles from "+articles";
import type * as Auth from "+auth";

export type InterestTrainingArticle = Articles.Queries.ArticleContent & {
  articleId: Articles.VO.ArticleIdType;
  status: Articles.VO.ArticleStatusEnum;
  opened: boolean;
};

export interface ListInterestTrainingSamples {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<InterestTrainingArticle>>;
}
