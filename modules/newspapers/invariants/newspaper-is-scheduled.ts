import * as bg from "@bgord/bun";
import * as VO from "+newspapers/value-objects";

class NewspaperIsScheduledError extends Error {}

type NewspaperIsScheduledConfigType = { status?: VO.NewspaperStatusEnum };

class NewspaperIsScheduledFactory extends bg.Invariant<NewspaperIsScheduledConfigType> {
  passes(config: NewspaperIsScheduledConfigType) {
    return config.status === VO.NewspaperStatusEnum.scheduled;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.is.scheduled";
  error = NewspaperIsScheduledError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperIsScheduled = new NewspaperIsScheduledFactory();
