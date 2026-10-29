import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import type { ArticleAssessmentsType } from "../../modules/assessments/services/article-assessments";
import type { SourceIdType } from "../../modules/sources/value-objects/source-id";

export enum ArticleMarkerEnum {
  clickbait = "clickbait",
  rare_source = "rare_source",
}

type ArticleMarkersInput = {
  source: ArticleListSource;
  assessments: ArticleAssessmentsType;
  rareSources: ReadonlySet<SourceIdType>;
};

export class ArticleMarkers {
  static for(input: ArticleMarkersInput): Array<ArticleMarkerEnum> {
    const clickbait = input.assessments.clickbait ? [ArticleMarkerEnum.clickbait] : [];
    const rareSource =
      input.source.type === ArticleSourceTypeEnum.rss && input.rareSources.has(input.source.sourceId)
        ? [ArticleMarkerEnum.rare_source]
        : [];

    return [...clickbait, ...rareSource];
  }
}
