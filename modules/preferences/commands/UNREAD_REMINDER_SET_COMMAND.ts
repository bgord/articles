import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { UnreadReminder } from "../value-objects/unread-reminder";

// Stryker disable next-line StringLiteral
export const UNREAD_REMINDER_SET_COMMAND = "UNREAD_REMINDER_SET_COMMAND";

export const UnreadReminderSetCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(UNREAD_REMINDER_SET_COMMAND),
  payload: v.object({ userId: Auth.VO.UserId, unreadReminder: UnreadReminder }),
});

export type UnreadReminderSetCommandType = v.InferOutput<typeof UnreadReminderSetCommand>;
