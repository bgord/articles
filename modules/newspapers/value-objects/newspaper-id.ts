import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const NewspaperId = v.pipe(bg.UUID, v.brand("NewspaperId"));
export type NewspaperIdType = v.InferOutput<typeof NewspaperId>;
