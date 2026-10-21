import * as bg from "@bgord/bun";
import * as v from "valibot";
import type { ArticleIdType } from "./article-id";

export const ArticleSignalsStream = {
  of: (articleId: ArticleIdType) => v.parse(bg.EventStream, `article_signals_${articleId}`),
};
