import * as v from "valibot";
import { ArticleArchiveStatusOptions } from "./article-archive-status.validation";

export const ArticleArchiveStatusError = { invalid: "article.archive.status.invalid" };

export const ArticleArchiveStatus = v.picklist(
  ArticleArchiveStatusOptions,
  ArticleArchiveStatusError.invalid,
);
export type ArticleArchiveStatusType = v.InferOutput<typeof ArticleArchiveStatus>;
