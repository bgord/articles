import * as v from "valibot";
import { NewspaperFailureReasonOptions } from "./newspaper-failure-reason-options";

export const NewspaperFailureReasonError = { invalid: "newspaper.failure.reason.invalid" };

export const NewspaperFailureReason = v.enum(
  NewspaperFailureReasonOptions,
  NewspaperFailureReasonError.invalid,
);
export type NewspaperFailureReasonType = v.InferOutput<typeof NewspaperFailureReason>;
