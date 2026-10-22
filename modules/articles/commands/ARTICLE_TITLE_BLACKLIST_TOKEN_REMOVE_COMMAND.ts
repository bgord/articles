import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleTitleToken } from "../value-objects/article-title-token";

// Stryker disable next-line StringLiteral
export const ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVE_COMMAND = "ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVE_COMMAND";

export const ArticleTitleBlacklistTokenRemoveCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVE_COMMAND),
  payload: v.object({ token: ArticleTitleToken, userId: Auth.VO.UserId }),
});

export type ArticleTitleBlacklistTokenRemoveCommandType = v.InferOutput<
  typeof ArticleTitleBlacklistTokenRemoveCommand
>;
