import * as v from "valibot";
import { ArticleDescriptionMax, ArticleDescriptionMin } from "./article-description.validation";

export const ArticleDescriptionError = {
  Type: "article.description.type",
  Invalid: "article.description.invalid",
};

export const ArticleDescription = v.pipe(
  v.string(ArticleDescriptionError.Type),
  v.trim(),
  v.minLength(ArticleDescriptionMin, ArticleDescriptionError.Invalid),
  v.maxLength(ArticleDescriptionMax, ArticleDescriptionError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleDescription"),
);

export type ArticleDescriptionType = v.InferOutput<typeof ArticleDescription>;
