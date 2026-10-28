// cSpell:ignore clickbaits
import type * as Articles from "+articles";
import type * as VO from "+assessments/value-objects";
import { InterestBand } from "./interest-band";

export type ArticleAssessmentsType = {
  interest: VO.ProbabilityType | null;
  band: VO.InterestBandEnum;
  clickbait: boolean | null;
};

export class ArticleAssessments {
  constructor(
    private readonly interests: ReadonlyMap<Articles.VO.ArticleIdType, VO.ProbabilityType>,
    private readonly clickbaits: ReadonlyMap<Articles.VO.ArticleIdType, boolean>,
  ) {}

  for(articleId: Articles.VO.ArticleIdType): ArticleAssessmentsType {
    const interest = this.interests.get(articleId) ?? null;

    return { interest, band: InterestBand.from(interest), clickbait: this.clickbaits.get(articleId) ?? null };
  }
}
