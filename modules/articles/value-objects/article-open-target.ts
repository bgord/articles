import * as v from "valibot";
import { ArticleOpenTargetOptions } from "./article-open-target-options";

export const ArticleOpenTargetError = { invalid: "article.open.target.invalid" };

export const ArticleOpenTarget = v.enum(ArticleOpenTargetOptions, ArticleOpenTargetError.invalid);
export type ArticleOpenTargetType = v.InferOutput<typeof ArticleOpenTarget>;
