import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "../value-objects/article-id";

// Stryker disable next-line StringLiteral
export const ARTICLE_FAVORITE_REMOVE_COMMAND = "ARTICLE_FAVORITE_REMOVE_COMMAND";

export const ArticleFavoriteRemoveCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_FAVORITE_REMOVE_COMMAND),
  payload: v.object({ articleId: ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleFavoriteRemoveCommandType = v.InferOutput<typeof ArticleFavoriteRemoveCommand>;
