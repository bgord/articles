import * as v from "valibot";
import { ArticleHostMax, ArticleHostPattern } from "./article-host.validation";

export const ArticleHostError = { Type: "article.host.type", Invalid: "article.host.invalid" };

export const ArticleHost = v.pipe(
  v.string(ArticleHostError.Type),
  v.toLowerCase(),
  v.transform((host) => host.replace(/^www\./, "")),
  v.maxLength(ArticleHostMax, ArticleHostError.Invalid),
  v.regex(new RegExp(`^${ArticleHostPattern}$`), ArticleHostError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleHost"),
);

export type ArticleHostType = v.InferOutput<typeof ArticleHost>;
