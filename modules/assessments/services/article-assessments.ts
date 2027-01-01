import type * as Articles from "+articles";
import type * as VO from "+assessments/value-objects";
import { InterestLikelihood } from "./interest-likelihood";

export type ArticleAssessmentsType = {
  interest: VO.ProbabilityType | null;
  likelyInteresting: boolean;
  clickbait: boolean | null;
};

export class ArticleAssessments {
  constructor(
    private readonly interests: ReadonlyMap<Articles.VO.ArticleIdType, VO.ProbabilityType>,
    private readonly clickbaits: ReadonlyMap<Articles.VO.ArticleIdType, boolean>,
  ) {}

  for(articleId: Articles.VO.ArticleIdType): ArticleAssessmentsType {
    const interest = this.interests.get(articleId) ?? null;

    return {
      interest,
      likelyInteresting: InterestLikelihood.isLikely(interest),
      clickbait: this.clickbaits.get(articleId) ?? null,
    };
  }
}
