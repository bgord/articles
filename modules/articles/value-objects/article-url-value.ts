import * as v from "valibot";
import { ArticleUrlMax } from "./article-url.validation";

export const ArticleUrlValueError = { Type: "article.url.type", Invalid: "article.url.invalid" };

export const ArticleUrlValue = v.pipe(
  v.string(ArticleUrlValueError.Type),
  v.trim(),
  v.url(ArticleUrlValueError.Invalid),
  v.maxLength(ArticleUrlMax, ArticleUrlValueError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleUrlValue"),
);

export type ArticleUrlValueType = v.InferOutput<typeof ArticleUrlValue>;
