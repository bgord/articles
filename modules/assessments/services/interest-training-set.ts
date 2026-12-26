import * as tools from "@bgord/tools";
import type * as Assessments from "+assessments";
import { InterestLabelEnum } from "../value-objects/interest-label";
import { ArticleAssessmentText } from "./article-assessment-text";
import { InterestLabeler } from "./interest-labeler";

type InterestTrainingCounts = {
  positives: tools.IntegerNonNegativeType;
  negatives: tools.IntegerNonNegativeType;
};

const HISTORY = tools.Duration.Days(720);

// Labelled articles from the last 720 days of history: older taste says little about the current one.
export class InterestTrainingSet {
  readonly samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>;

  constructor(articles: ReadonlyArray<Assessments.Queries.InterestTrainingArticle>) {
    const samples = articles.flatMap((article) => {
      const label = InterestLabeler.label(article);
      const text = ArticleAssessmentText.compose(article);

      if (label === null || text === null) return [];

      return [
        {
          article: { text, source: article.source },
          label,
          addedAt: article.addedAt,
          decidedAt: article.decidedAt,
        },
      ];
    });
    const newest = samples.reduce((latest, sample) => Math.max(latest, sample.addedAt), 0);

    this.samples = samples.filter((sample) => sample.addedAt > newest - HISTORY.ms);
  }

  counts(): InterestTrainingCounts {
    const positives = this.samples.filter((sample) => sample.label === InterestLabelEnum.positive).length;

    return {
      positives: tools.Int.nonNegative(positives),
      negatives: tools.Int.nonNegative(this.samples.length - positives),
    };
  }
}
