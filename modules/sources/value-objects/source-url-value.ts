import * as v from "valibot";
import { SourceHost } from "./source-host";
import { SourceUrlMax } from "./source-url.validation";

export const SourceUrlValueError = { Type: "source.url.type", Invalid: "source.url.invalid" };

const SourceUrlProtocols = ["http:", "https:"];

export const SourceUrlValue = v.pipe(
  v.string(SourceUrlValueError.Type),
  v.trim(),
  v.url(SourceUrlValueError.Invalid),
  v.check((url) => {
    const parsed = URL.parse(url);

    // Stryker disable next-line BooleanLiteral: v.url rejects unparsable input before this check
    if (!parsed) return false;

    return SourceUrlProtocols.includes(parsed.protocol) && v.is(SourceHost, parsed.hostname);
  }, SourceUrlValueError.Invalid),
  v.maxLength(SourceUrlMax, SourceUrlValueError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("SourceUrlValue"),
);

export type SourceUrlValueType = v.InferOutput<typeof SourceUrlValue>;
