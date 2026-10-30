import * as v from "valibot";
import { SourceTitleMax, SourceTitleMin } from "./source-title.validation";

export const SourceTitleError = { Type: "source.title.type", Invalid: "source.title.invalid" };

export const SourceTitle = v.pipe(
  v.string(SourceTitleError.Type),
  v.trim(),
  v.minLength(SourceTitleMin, SourceTitleError.Invalid),
  v.maxLength(SourceTitleMax, SourceTitleError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("SourceTitle"),
);

export type SourceTitleType = v.InferOutput<typeof SourceTitle>;
