import * as v from "valibot";
import { NewspaperArticleInclusionOptions } from "./newspaper-article-inclusion-options";

export const NewspaperArticleInclusionError = { invalid: "newspaper.article.inclusion.invalid" };

export const NewspaperArticleInclusion = v.enum(
  NewspaperArticleInclusionOptions,
  NewspaperArticleInclusionError.invalid,
);
export type NewspaperArticleInclusionType = v.InferOutput<typeof NewspaperArticleInclusion>;
