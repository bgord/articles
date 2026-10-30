import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { NewspaperFailureReason } from "../value-objects/newspaper-failure-reason";
import { NewspaperId } from "../value-objects/newspaper-id";

export const NEWSPAPER_FAILED_EVENT = "NEWSPAPER_FAILED_EVENT";

export const NewspaperFailedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(NEWSPAPER_FAILED_EVENT),
  version: v.literal(2),
  payload: v.object({
    newspaperId: NewspaperId,
    userId: Auth.VO.UserId,
    reason: NewspaperFailureReason,
  }),
});

export type NewspaperFailedEventType = v.InferOutput<typeof NewspaperFailedEvent>;
