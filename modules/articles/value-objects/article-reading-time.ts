import * as tools from "@bgord/tools";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const ArticleReadingTime = v.pipe(tools.IntegerPositive, v.brand("ArticleReadingTime"));
export type ArticleReadingTimeType = v.InferOutput<typeof ArticleReadingTime>;
