import type * as tools from "@bgord/tools";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type { ArticleAssessmentText } from "+assessments/services/article-assessment-text";
import type * as VO from "+assessments/value-objects";

export type InterestArticle = { text: ArticleAssessmentText; source: Articles.VO.ArticleSourceType };

export type InterestTrainingSample = {
  article: InterestArticle;
  label: VO.InterestLabelEnum;
  addedAt: tools.TimestampValueType;
  decidedAt: tools.TimestampValueType;
};

export type InterestModelCandidate<Model> = { auc: VO.ProbabilityType; model: Model };

export type InterestPrediction = { version: VO.InterestModelVersionType; probability: VO.ProbabilityType };

export interface InterestModelPort<Model> {
  // Null when the samples give no measurable candidate.
  fit(samples: ReadonlyArray<InterestTrainingSample>): Promise<InterestModelCandidate<Model> | null>;
  activate(userId: Auth.VO.UserIdType, candidate: InterestModelCandidate<Model>): Promise<void>;
  predict(userId: Auth.VO.UserIdType, article: InterestArticle): Promise<InterestPrediction | null>;
  forget(userId: Auth.VO.UserIdType): Promise<void>;
}
