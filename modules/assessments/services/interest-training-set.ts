import * as tools from "@bgord/tools";
import type * as Assessments from "+assessments";
import { InterestLabelEnum } from "../value-objects/interest-label";
import { ArticleAssessmentText } from "./article-assessment-text";
import { InterestLabeler } from "./interest-labeler";

type InterestTrainingCounts = {
  positives: tools.IntegerNonNegativeType;
  negatives: tools.IntegerNonNegativeType;
};

export class InterestTrainingSet {
  readonly samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>;

  constructor(articles: ReadonlyArray<Assessments.Queries.InterestTrainingArticle>) {
    this.samples = articles.flatMap((article) => {
      const label = InterestLabeler.label(article);
      const text = ArticleAssessmentText.compose(article);

      return label === null || text === null ? [] : [{ article: { text, source: article.source }, label }];
    });
  }

  counts(): InterestTrainingCounts {
    const positives = this.samples.filter((sample) => sample.label === InterestLabelEnum.positive).length;

    return {
      positives: tools.Int.nonNegative(positives),
      negatives: tools.Int.nonNegative(this.samples.length - positives),
    };
  }
}
