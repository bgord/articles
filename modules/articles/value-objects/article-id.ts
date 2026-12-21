import * as bg from "@bgord/bun";
import * as v from "valibot";

export const ArticleId = v.pipe(bg.UUID, v.brand("ArticleId"));
export type ArticleIdType = v.InferOutput<typeof ArticleId>;
