import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";

export const INTEREST_MODEL_TRAIN_JOB = "INTEREST_MODEL_TRAIN_JOB";

export const InterestModelTrainJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(INTEREST_MODEL_TRAIN_JOB),
  payload: v.object({ userId: Auth.VO.UserId }),
});

export type InterestModelTrainJobType = v.InferOutput<typeof InterestModelTrainJobSchema>;
