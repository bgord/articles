import * as bg from "@bgord/bun";

const UNREAD_REMINDER_THRESHOLD = 10;

class UnreadReminderThresholdError extends Error {}

type UnreadReminderThresholdConfigType = { count: number };

class UnreadReminderThresholdFactory extends bg.Invariant<UnreadReminderThresholdConfigType> {
  passes(config: UnreadReminderThresholdConfigType) {
    return config.count >= UNREAD_REMINDER_THRESHOLD;
  }

  // Stryker disable next-line StringLiteral
  message = "unread.reminder.threshold";
  error = UnreadReminderThresholdError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const UnreadReminderThreshold = new UnreadReminderThresholdFactory();
