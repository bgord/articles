import * as tools from "@bgord/tools";
import * as v from "valibot";
import { ArticleId } from "../../modules/articles/value-objects/article-id";

export const ArticleUnreadCursorError = { invalid: "article.unread.cursor.invalid" };

export const ArticleUnreadCursor = v.object(
  { createdAt: tools.TimestampValue, id: ArticleId },
  ArticleUnreadCursorError.invalid,
);
