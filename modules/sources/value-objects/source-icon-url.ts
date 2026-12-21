import * as v from "valibot";
import { SourceUrlValue, SourceUrlValueError } from "./source-url-value";

export const SourceIconUrl = v.pipe(
  v.string(SourceUrlValueError.Type),
  v.trim(),
  v.check((url) => v.is(SourceUrlValue, url), SourceUrlValueError.Invalid),
  v.brand("SourceIconUrl"),
);

export type SourceIconUrlType = v.InferOutput<typeof SourceIconUrl>;
