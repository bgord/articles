import { ArticleStatusEnum } from "./article-status";

export const ArticleArchiveStatusOptions = [
  ArticleStatusEnum.read,
  ArticleStatusEnum.dismissed,
  ArticleStatusEnum.delivered,
] as const;
