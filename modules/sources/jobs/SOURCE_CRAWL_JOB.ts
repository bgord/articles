import * as bg from "@bgord/bun";
import * as v from "valibot";
import { SourceId } from "../value-objects/source-id";

export const SOURCE_CRAWL_JOB = "SOURCE_CRAWL_JOB";

export const SourceCrawlJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(SOURCE_CRAWL_JOB),
  payload: v.object({ sourceId: SourceId }),
});

export type SourceCrawlJobType = v.InferOutput<typeof SourceCrawlJobSchema>;
