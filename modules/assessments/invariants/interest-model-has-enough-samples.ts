import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

const MIN_SAMPLES_PER_LABEL = 50;

class InterestModelHasEnoughSamplesError extends Error {}

type InterestModelHasEnoughSamplesConfigType = {
  positives: tools.IntegerNonNegativeType;
  negatives: tools.IntegerNonNegativeType;
};

class InterestModelHasEnoughSamplesFactory extends bg.Invariant<InterestModelHasEnoughSamplesConfigType> {
  passes(config: InterestModelHasEnoughSamplesConfigType) {
    return config.positives >= MIN_SAMPLES_PER_LABEL && config.negatives >= MIN_SAMPLES_PER_LABEL;
  }

  // Stryker disable next-line StringLiteral
  message = "interest.model.has.enough.samples";
  error = InterestModelHasEnoughSamplesError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const InterestModelHasEnoughSamples = new InterestModelHasEnoughSamplesFactory();
