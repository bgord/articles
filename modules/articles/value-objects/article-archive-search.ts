import * as v from "valibot";
import { ArticleUrlMax } from "./article-url.validation";

export const ArticleArchiveSearchError = {
  Type: "article.archive.search.type",
  Invalid: "article.archive.search.invalid",
};

export const ArticleArchiveSearch = v.pipe(
  v.string(ArticleArchiveSearchError.Type),
  v.trim(),
  v.minLength(3, ArticleArchiveSearchError.Invalid),
  v.maxLength(ArticleUrlMax, ArticleArchiveSearchError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleArchiveSearch"),
);

export type ArticleArchiveSearchType = v.InferOutput<typeof ArticleArchiveSearch>;
