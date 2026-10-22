import * as v from "valibot";
import { ArticleArchiveSearchMax, ArticleArchiveSearchMin } from "./article-archive-search.validation";

export const ArticleArchiveSearchError = {
  Type: "article.archive.search.type",
  Invalid: "article.archive.search.invalid",
};

export const ArticleArchiveSearch = v.pipe(
  v.string(ArticleArchiveSearchError.Type),
  v.trim(),
  v.minLength(ArticleArchiveSearchMin, ArticleArchiveSearchError.Invalid),
  v.maxLength(ArticleArchiveSearchMax, ArticleArchiveSearchError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleArchiveSearch"),
);

export type ArticleArchiveSearchType = v.InferOutput<typeof ArticleArchiveSearch>;
