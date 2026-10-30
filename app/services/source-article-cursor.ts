import * as tools from "@bgord/tools";
import * as v from "valibot";
import { ArticleId } from "../../modules/articles/value-objects/article-id";

export const SourceArticleCursorError = { invalid: "source.article.cursor.invalid" };

export const SourceArticleCursor = v.object(
  { createdAt: tools.TimestampValue, id: ArticleId },
  SourceArticleCursorError.invalid,
);
