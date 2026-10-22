import * as bg from "@bgord/bun";
import type * as VO from "+preferences/value-objects";

class NewspaperDeliveryEmailHasChangedError extends Error {}

type NewspaperDeliveryEmailHasChangedConfigType = {
  current: VO.NewspaperDeliveryEmailType | null;
  candidate: VO.NewspaperDeliveryEmailType;
};

class NewspaperDeliveryEmailHasChangedFactory extends bg.Invariant<
  NewspaperDeliveryEmailHasChangedConfigType
> {
  passes(config: NewspaperDeliveryEmailHasChangedConfigType) {
    return config.current !== config.candidate;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.delivery.email.has.changed";
  error = NewspaperDeliveryEmailHasChangedError;
  kind = bg.InvariantFailureKind.precondition;
}

export const NewspaperDeliveryEmailHasChanged = new NewspaperDeliveryEmailHasChangedFactory();
