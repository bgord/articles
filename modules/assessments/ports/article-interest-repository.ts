import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as VO from "+assessments/value-objects";

export type ArticleInterest = {
  articleId: Articles.VO.ArticleIdType;
  userId: Auth.VO.UserIdType;
  probability: VO.ProbabilityType;
  modelVersion: VO.InterestModelVersionType;
};

export interface ArticleInterestRepositoryPort {
  save(interest: ArticleInterest): Promise<void>;
}
