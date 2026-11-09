import * as v from "valibot";
import { NewspaperFailureReasonOptions } from "./newspaper-failure-reason-options";

// Stryker disable next-line StringLiteral: reason is produced internally, never parsed from user input
export const NewspaperFailureReasonError = { invalid: "newspaper.failure.reason.invalid" };

export const NewspaperFailureReason = v.enum(
  NewspaperFailureReasonOptions,
  NewspaperFailureReasonError.invalid,
);
export type NewspaperFailureReasonType = v.InferOutput<typeof NewspaperFailureReason>;
