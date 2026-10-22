import * as v from "valibot";
import { ArticleStatusEnum } from "./article-status";

export const ArticleArchiveStatusError = { invalid: "article.archive.status.invalid" };

export const ArticleArchiveStatusOptions = [
  ArticleStatusEnum.read,
  ArticleStatusEnum.dismissed,
  ArticleStatusEnum.delivered,
] as const;

export const ArticleArchiveStatus = v.picklist(
  ArticleArchiveStatusOptions,
  ArticleArchiveStatusError.invalid,
);
export type ArticleArchiveStatusType = v.InferOutput<typeof ArticleArchiveStatus>;
