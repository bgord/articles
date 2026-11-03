import * as bg from "@bgord/bun";
import type * as VO from "+newspapers/value-objects";

class NewspaperExistsError extends Error {}

type NewspaperExistsConfigType = { status?: VO.NewspaperStatusEnum };

class NewspaperExistsFactory extends bg.Invariant<NewspaperExistsConfigType> {
  passes(config: NewspaperExistsConfigType) {
    return config.status !== undefined;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.exists";
  error = NewspaperExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const NewspaperExists = new NewspaperExistsFactory();
