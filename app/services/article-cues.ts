import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import type { ArticleAssessmentsType } from "../../modules/assessments/services/article-assessments";
import type { ProbabilityType } from "../../modules/assessments/value-objects/probability";
import type { SourceIdType } from "../../modules/sources/value-objects/source-id";

export enum ArticleMarkerEnum {
  likely_interesting = "likely_interesting",
  clickbait = "clickbait",
  rare_source = "rare_source",
}

export type ArticleCuesType = {
  interest: ProbabilityType | null;
  markers: Array<ArticleMarkerEnum>;
};

type ArticleCuesInput = {
  source: ArticleListSource;
  assessments: ArticleAssessmentsType;
  rareSources: ReadonlySet<SourceIdType>;
};

export class ArticleCues {
  static for(input: ArticleCuesInput): ArticleCuesType {
    const likelyInteresting = input.assessments.likelyInteresting
      ? [ArticleMarkerEnum.likely_interesting]
      : [];
    const clickbait = input.assessments.clickbait ? [ArticleMarkerEnum.clickbait] : [];
    const rareSource =
      input.source.type === ArticleSourceTypeEnum.rss && input.rareSources.has(input.source.sourceId)
        ? [ArticleMarkerEnum.rare_source]
        : [];

    return {
      interest: input.assessments.interest,
      markers: [...likelyInteresting, ...clickbait, ...rareSource],
    };
  }
}
