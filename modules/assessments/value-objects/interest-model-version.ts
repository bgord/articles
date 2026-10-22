import * as tools from "@bgord/tools";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const InterestModelVersion = v.pipe(tools.IntegerPositive, v.brand("InterestModelVersion"));
export type InterestModelVersionType = v.InferOutput<typeof InterestModelVersion>;
