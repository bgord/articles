import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const ArticleId = v.pipe(bg.UUID, v.brand("ArticleId"));
export type ArticleIdType = v.InferOutput<typeof ArticleId>;
