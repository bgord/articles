import * as v from "valibot";
import { SourceHost } from "./source-host";
import { SourceUrlMax } from "./source-url.validation";

export const SourceUrlError = { Type: "source.url.type", Invalid: "source.url.invalid" };

const SourceUrlProtocols = ["http:", "https:"];

export const SourceUrl = v.pipe(
  v.string(SourceUrlError.Type),
  v.trim(),
  v.url(SourceUrlError.Invalid),
  v.check((url) => {
    const parsed = URL.parse(url);

    // Stryker disable next-line BooleanLiteral: v.url rejects unparsable input before this check
    if (!parsed) return false;

    return SourceUrlProtocols.includes(parsed.protocol) && v.is(SourceHost, parsed.hostname);
  }, SourceUrlError.Invalid),
  v.maxLength(SourceUrlMax, SourceUrlError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("SourceUrl"),
);

export type SourceUrlType = v.InferOutput<typeof SourceUrl>;
