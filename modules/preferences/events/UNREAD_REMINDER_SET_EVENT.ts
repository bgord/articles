import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { UnreadReminder } from "../value-objects/unread-reminder";

export const UNREAD_REMINDER_SET_EVENT = "UNREAD_REMINDER_SET_EVENT";

export const UnreadReminderSetEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(UNREAD_REMINDER_SET_EVENT),
  payload: v.object({ userId: Auth.VO.UserId, unreadReminder: UnreadReminder }),
});

export type UnreadReminderSetEventType = v.InferOutput<typeof UnreadReminderSetEvent>;
