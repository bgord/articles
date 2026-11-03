import * as tools from "@bgord/tools";
import * as v from "valibot";
import { ArticleId } from "./article-id";

export const ArticleUnreadCursorError = { invalid: "article.unread.cursor.invalid" };

export const ArticleUnreadCursor = v.object(
  { updatedAt: tools.TimestampValue, id: ArticleId },
  ArticleUnreadCursorError.invalid,
);
export type ArticleUnreadCursorType = v.InferOutput<typeof ArticleUnreadCursor>;
