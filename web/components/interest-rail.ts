// cSpell:ignore unscored
import { InterestBandEnum } from "../../modules/assessments/value-objects/interest-band";

export const InterestRail = {
  [InterestBandEnum.likely]: { "data-bcl": "positive-400", "data-bsl": "solid" },
  [InterestBandEnum.maybe]: { "data-bcl": "neutral-600", "data-bsl": "solid" },
  [InterestBandEnum.unlikely]: { "data-bcl": "neutral-800", "data-bsl": "solid" },
  [InterestBandEnum.unscored]: { "data-bcl": "alpha-subtle", "data-bsl": "solid" },
} as const;

export const InterestRailTitle = {
  [InterestBandEnum.likely]: "article.interest.likely",
  [InterestBandEnum.maybe]: "article.interest.maybe",
  [InterestBandEnum.unlikely]: "article.interest.unlikely",
  [InterestBandEnum.unscored]: "article.interest.not_scored",
} as const;

export const InterestRailVariables = (interest: number | null) =>
  interest === null ? undefined : { percent: Math.round(interest * 100) };
