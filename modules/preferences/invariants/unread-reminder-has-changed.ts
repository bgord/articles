import * as bg from "@bgord/bun";
import type * as VO from "+preferences/value-objects";

class UnreadReminderHasChangedError extends Error {}

type UnreadReminderHasChangedConfigType = {
  current: VO.UnreadReminderType;
  candidate: VO.UnreadReminderType;
};

class UnreadReminderHasChangedFactory extends bg.Invariant<UnreadReminderHasChangedConfigType> {
  passes(config: UnreadReminderHasChangedConfigType) {
    return config.current !== config.candidate;
  }

  // Stryker disable next-line StringLiteral
  message = "unread.reminder.has.changed";
  error = UnreadReminderHasChangedError;
  kind = bg.InvariantFailureKind.precondition;
}

export const UnreadReminderHasChanged = new UnreadReminderHasChangedFactory();
