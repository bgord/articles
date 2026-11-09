import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";

export const APP_OPENED_EVENT = "APP_OPENED_EVENT";

export const AppOpenedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(APP_OPENED_EVENT),
  payload: v.object({ userId: Auth.VO.UserId }),
});

export type AppOpenedEventType = v.InferOutput<typeof AppOpenedEvent>;
