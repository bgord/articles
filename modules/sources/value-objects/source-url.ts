import * as v from "valibot";
import { SourceUrlMax } from "./source-url.validation";

export const SourceUrlError = { Type: "source.url.type", Invalid: "source.url.invalid" };

export const SourceUrl = v.pipe(
  v.string(SourceUrlError.Type),
  v.trim(),
  v.url(SourceUrlError.Invalid),
  v.maxLength(SourceUrlMax, SourceUrlError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("SourceUrl"),
);

export type SourceUrlType = v.InferOutput<typeof SourceUrl>;
