import * as bg from "@bgord/bun";
import * as v from "valibot";
import { NewspaperId } from "../value-objects/newspaper-id";

export const NEWSPAPER_SEND_JOB = "NEWSPAPER_SEND_JOB";

export const NewspaperSendJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(NEWSPAPER_SEND_JOB),
  payload: v.object({ newspaperId: NewspaperId }),
});

export type NewspaperSendJobType = v.InferOutput<typeof NewspaperSendJobSchema>;
