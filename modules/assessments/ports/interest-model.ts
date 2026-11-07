import type * as Auth from "+auth";
import type * as VO from "+assessments/value-objects";

export type InterestTrainingSample = { text: string; label: VO.InterestLabelEnum };

export type InterestModelCandidate<Model> = { auc: VO.ProbabilityType; model: Model };

export type InterestPrediction = { version: VO.InterestModelVersionType; probability: VO.ProbabilityType };

export interface InterestModelPort<Model> {
  fit(samples: ReadonlyArray<InterestTrainingSample>): Promise<InterestModelCandidate<Model> | null>;
  activate(userId: Auth.VO.UserIdType, candidate: InterestModelCandidate<Model>): Promise<void>;
  predict(userId: Auth.VO.UserIdType, text: string): Promise<InterestPrediction | null>;
}
