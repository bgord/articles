import * as bg from "@bgord/bun";
import * as v from "valibot";
import { SourceUrl } from "../value-objects/source-url";

export const SOURCE_FEED_PROBE_JOB = "SOURCE_FEED_PROBE_JOB";

export const SourceFeedProbeJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(SOURCE_FEED_PROBE_JOB),
  payload: v.object({ url: SourceUrl }),
});

export type SourceFeedProbeJobType = v.InferOutput<typeof SourceFeedProbeJobSchema>;
