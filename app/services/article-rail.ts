import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import type { ArticleAssessmentsType } from "../../modules/assessments/services/article-assessments";
import type { InterestBandEnum } from "../../modules/assessments/value-objects/interest-band";
import type { ProbabilityType } from "../../modules/assessments/value-objects/probability";
import type { SourceIdType } from "../../modules/sources/value-objects/source-id";

export enum ArticleMarkerEnum {
  clickbait = "clickbait",
  rare_source = "rare_source",
}

export type ArticleRailType = {
  band: InterestBandEnum;
  interest: ProbabilityType | null;
  markers: Array<ArticleMarkerEnum>;
};

type ArticleRailInput = {
  source: ArticleListSource;
  assessments: ArticleAssessmentsType;
  rareSources: ReadonlySet<SourceIdType>;
};

export class ArticleRail {
  static for(input: ArticleRailInput): ArticleRailType {
    const clickbait = input.assessments.clickbait ? [ArticleMarkerEnum.clickbait] : [];
    const rareSource =
      input.source.type === ArticleSourceTypeEnum.rss && input.rareSources.has(input.source.sourceId)
        ? [ArticleMarkerEnum.rare_source]
        : [];

    return {
      band: input.assessments.band,
      interest: input.assessments.interest,
      markers: [...clickbait, ...rareSource],
    };
  }
}
