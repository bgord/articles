import * as bg from "@bgord/bun";
import * as v from "valibot";
import { SourceId } from "../value-objects/source-id";

export const SOURCE_ICON_CHECK_JOB = "SOURCE_ICON_CHECK_JOB";

export const SourceIconCheckJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(SOURCE_ICON_CHECK_JOB),
  payload: v.object({ sourceId: SourceId }),
});

export type SourceIconCheckJobType = v.InferOutput<typeof SourceIconCheckJobSchema>;
