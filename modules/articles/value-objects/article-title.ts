import * as v from "valibot";
import { ArticleTitleMax, ArticleTitleMin } from "./article-title.validation";

export const ArticleTitleError = { Type: "article.title.type", Invalid: "article.title.invalid" };

export const ArticleTitle = v.pipe(
  v.string(ArticleTitleError.Type),
  v.trim(),
  v.minLength(ArticleTitleMin, ArticleTitleError.Invalid),
  v.transform((value) => value.slice(0, ArticleTitleMax)),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleTitle"),
);

export type ArticleTitleType = v.InferOutput<typeof ArticleTitle>;
