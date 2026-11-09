import * as bg from "@bgord/bun";
import * as v from "valibot";
import { SourceUrlValue } from "../value-objects/source-url-value";

export const SOURCE_FEED_PROBE_JOB = "SOURCE_FEED_PROBE_JOB";

export const SourceFeedProbeJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(SOURCE_FEED_PROBE_JOB),
  payload: v.object({ url: SourceUrlValue }),
});

export type SourceFeedProbeJobType = v.InferOutput<typeof SourceFeedProbeJobSchema>;
