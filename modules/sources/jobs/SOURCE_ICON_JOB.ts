import * as bg from "@bgord/bun";
import * as v from "valibot";
import { SourceId } from "../value-objects/source-id";

export const SOURCE_ICON_JOB = "SOURCE_ICON_JOB";

export const SourceIconJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(SOURCE_ICON_JOB),
  payload: v.object({ sourceId: SourceId }),
});

export type SourceIconJobType = v.InferOutput<typeof SourceIconJobSchema>;
