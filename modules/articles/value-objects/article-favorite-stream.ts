import * as bg from "@bgord/bun";
import * as v from "valibot";
import type { ArticleIdType } from "./article-id";

export const ArticleFavoriteStream = {
  of: (articleId: ArticleIdType) => v.parse(bg.EventStream, `article_favorite_${articleId}`),
};
