import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const SourceId = v.pipe(bg.UUID, v.brand("SourceId"));
export type SourceIdType = v.InferOutput<typeof SourceId>;
