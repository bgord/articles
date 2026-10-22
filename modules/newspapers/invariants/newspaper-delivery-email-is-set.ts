import * as bg from "@bgord/bun";
import type * as PreferencesVO from "+preferences/value-objects";

class NewspaperDeliveryEmailIsSetError extends Error {}

type NewspaperDeliveryEmailIsSetConfigType = { email: PreferencesVO.NewspaperDeliveryEmailType | null };
type NewspaperDeliveryEmailIsSetPassedConfigType = { email: PreferencesVO.NewspaperDeliveryEmailType };

class NewspaperDeliveryEmailIsSetFactory extends bg.Invariant<
  NewspaperDeliveryEmailIsSetConfigType,
  NewspaperDeliveryEmailIsSetPassedConfigType
> {
  passes(config: NewspaperDeliveryEmailIsSetConfigType) {
    return config.email !== null;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.delivery.email.is.set";
  error = NewspaperDeliveryEmailIsSetError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperDeliveryEmailIsSet = new NewspaperDeliveryEmailIsSetFactory();
