import * as bg from "@bgord/bun";
import type { ProbabilityType } from "../value-objects/probability";

const MIN_AUC = 0.65;

class InterestModelIsAccurateError extends Error {}

type InterestModelIsAccurateConfigType = { auc: ProbabilityType };

class InterestModelIsAccurateFactory extends bg.Invariant<InterestModelIsAccurateConfigType> {
  passes(config: InterestModelIsAccurateConfigType) {
    return config.auc >= MIN_AUC;
  }

  // Stryker disable next-line StringLiteral
  message = "interest.model.is.accurate";
  error = InterestModelIsAccurateError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const InterestModelIsAccurate = new InterestModelIsAccurateFactory();
