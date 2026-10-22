import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";
import type * as VO from "+assessments/value-objects";

export type InterestTrainingSample = { text: string; label: VO.InterestLabelEnum };

export type InterestModelTraining = { auc: VO.ProbabilityType; activated: boolean };

export type InterestPrediction = {
  version: VO.InterestModelVersionType;
  probabilities: ReadonlyArray<VO.ProbabilityType>;
};

export interface InterestModelPort {
  train(
    userId: Auth.VO.UserIdType,
    samples: ReadonlyArray<InterestTrainingSample>,
  ): Promise<InterestModelTraining | null>;
  predict(userId: Auth.VO.UserIdType, texts: ReadonlyArray<string>): Promise<InterestPrediction | null>;
  verify(): Promise<bg.PrerequisiteVerificationResult>;
}
