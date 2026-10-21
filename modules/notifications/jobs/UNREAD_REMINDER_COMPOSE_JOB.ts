import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";

export const UNREAD_REMINDER_COMPOSE_JOB = "UNREAD_REMINDER_COMPOSE_JOB";

export const UnreadReminderComposeJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(UNREAD_REMINDER_COMPOSE_JOB),
  payload: v.object({ userId: Auth.VO.UserId, dayIsoId: tools.DayIsoId }),
});

export type UnreadReminderComposeJobType = v.InferOutput<typeof UnreadReminderComposeJobSchema>;
