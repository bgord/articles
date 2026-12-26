import * as v from "valibot";
import { ArticleArchiveSearchMin } from "./article-archive-search.validation";
import { ArticleUrlMax } from "./article-url.validation";

export const ArticleArchiveSearchError = {
  Type: "article.archive.search.type",
  Invalid: "article.archive.search.invalid",
};

export const ArticleArchiveSearch = v.pipe(
  v.string(ArticleArchiveSearchError.Type),
  v.trim(),
  v.minLength(ArticleArchiveSearchMin, ArticleArchiveSearchError.Invalid),
  v.maxLength(ArticleUrlMax, ArticleArchiveSearchError.Invalid),
  v.brand("ArticleArchiveSearch"),
);

export type ArticleArchiveSearchType = v.InferOutput<typeof ArticleArchiveSearch>;
