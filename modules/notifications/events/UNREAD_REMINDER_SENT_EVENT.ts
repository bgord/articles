import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";

export const UNREAD_REMINDER_SENT_EVENT = "UNREAD_REMINDER_SENT_EVENT";

export const UnreadReminderSentEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(UNREAD_REMINDER_SENT_EVENT),
  payload: v.object({ userId: Auth.VO.UserId, dayIsoId: tools.DayIsoId, count: tools.IntegerNonNegative }),
});

export type UnreadReminderSentEventType = v.InferOutput<typeof UnreadReminderSentEvent>;
