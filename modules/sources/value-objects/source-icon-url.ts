import * as v from "valibot";
import { SourceUrl, SourceUrlError } from "./source-url";

export const SourceIconUrl = v.pipe(
  v.string(SourceUrlError.Type),
  v.trim(),
  v.check((url) => v.is(SourceUrl, url), SourceUrlError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("SourceIconUrl"),
);

export type SourceIconUrlType = v.InferOutput<typeof SourceIconUrl>;
