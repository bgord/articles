import * as v from "valibot";
import { ArticleSourceOptions } from "./article-source-options";

export const ArticleSourceError = { invalid: "article.source.invalid" };

export const ArticleSource = v.enum(ArticleSourceOptions, ArticleSourceError.invalid);
export type ArticleSourceType = v.InferOutput<typeof ArticleSource>;
