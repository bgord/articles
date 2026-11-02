import * as v from "valibot";
import { SourceHostMax } from "./source-host.validation";

export const SourceHostError = { Type: "source.host.type", Invalid: "source.host.invalid" };

export const SourceHost = v.pipe(
  v.string(SourceHostError.Type),
  v.toLowerCase(),
  v.transform((host) => host.replace(/^www\./, "")),
  v.nonEmpty(SourceHostError.Invalid),
  v.maxLength(SourceHostMax, SourceHostError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("SourceHost"),
);

export type SourceHostType = v.InferOutput<typeof SourceHost>;
