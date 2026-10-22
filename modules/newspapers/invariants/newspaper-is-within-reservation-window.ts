import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class NewspaperIsWithinReservationWindowError extends Error {}

type NewspaperIsWithinReservationWindowConfigType = { createdAt: tools.Timestamp; start: tools.Timestamp };

class NewspaperIsWithinReservationWindowFactory extends bg.Invariant<NewspaperIsWithinReservationWindowConfigType> {
  passes(config: NewspaperIsWithinReservationWindowConfigType) {
    return config.createdAt.isAfter(config.start);
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.is.within.reservation.window";
  error = NewspaperIsWithinReservationWindowError;
  kind = bg.InvariantFailureKind.precondition;
}

export const NewspaperIsWithinReservationWindow = new NewspaperIsWithinReservationWindowFactory();
