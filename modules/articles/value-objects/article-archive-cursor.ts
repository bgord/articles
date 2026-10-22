import * as tools from "@bgord/tools";
import * as v from "valibot";
import { ArticleId } from "./article-id";

export const ArticleArchiveCursorError = { invalid: "article.archive.cursor.invalid" };

export const ArticleArchiveCursor = v.object(
  { updatedAt: tools.TimestampValue, id: ArticleId },
  ArticleArchiveCursorError.invalid,
);
export type ArticleArchiveCursorType = v.InferOutput<typeof ArticleArchiveCursor>;
