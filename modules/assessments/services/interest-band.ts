// cSpell:ignore unscored
import * as VO from "+assessments/value-objects";

export class InterestBand {
  static readonly LIKELY_THRESHOLD = 0.25;

  static readonly MAYBE_THRESHOLD = 0.1;

  static from(probability: VO.ProbabilityType | null): VO.InterestBandEnum {
    if (probability === null) return VO.InterestBandEnum.unscored;
    if (probability >= InterestBand.LIKELY_THRESHOLD) return VO.InterestBandEnum.likely;
    if (probability >= InterestBand.MAYBE_THRESHOLD) return VO.InterestBandEnum.maybe;
    return VO.InterestBandEnum.unlikely;
  }
}
