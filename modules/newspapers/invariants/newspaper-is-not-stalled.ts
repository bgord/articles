import * as bg from "@bgord/bun";
import { NewspaperStatusEnum } from "../value-objects/newspaper-status";

class NewspaperIsNotStalledError extends Error {}

type NewspaperIsNotStalledConfigType = { status: NewspaperStatusEnum };

class NewspaperIsNotStalledFactory extends bg.Invariant<NewspaperIsNotStalledConfigType> {
  passes(config: NewspaperIsNotStalledConfigType) {
    return config.status !== NewspaperStatusEnum.stalled;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.is.not.stalled";
  error = NewspaperIsNotStalledError;
  kind = bg.InvariantFailureKind.precondition;
}

export const NewspaperIsNotStalled = new NewspaperIsNotStalledFactory();
