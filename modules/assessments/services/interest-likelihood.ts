import type * as VO from "+assessments/value-objects";

export class InterestLikelihood {
  static readonly LIKELY = 0.4;

  static isLikely(probability: VO.ProbabilityType | null): boolean {
    return probability !== null && probability >= InterestLikelihood.LIKELY;
  }
}
