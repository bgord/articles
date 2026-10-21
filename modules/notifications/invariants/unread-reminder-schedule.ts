import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";

class UnreadReminderScheduleError extends Error {}

type UnreadReminderScheduleConfigType = { timestamp: tools.TimestampValueType };

class UnreadReminderScheduleFactory extends bg.Invariant<UnreadReminderScheduleConfigType> {
  passes(config: UnreadReminderScheduleConfigType) {
    return tools.Hour.fromTimestampValue(config.timestamp).equals(tools.Hour.fromNumber(7));
  }

  // Stryker disable next-line StringLiteral
  message = "unread.reminder.schedule";
  error = UnreadReminderScheduleError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const UnreadReminderSchedule = new UnreadReminderScheduleFactory();
