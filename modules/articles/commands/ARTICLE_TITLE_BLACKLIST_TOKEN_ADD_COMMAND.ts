import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleTitleToken } from "../value-objects/article-title-token";

// Stryker disable next-line StringLiteral
export const ARTICLE_TITLE_BLACKLIST_TOKEN_ADD_COMMAND = "ARTICLE_TITLE_BLACKLIST_TOKEN_ADD_COMMAND";

export const ArticleTitleBlacklistTokenAddCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_TITLE_BLACKLIST_TOKEN_ADD_COMMAND),
  payload: v.object({ token: ArticleTitleToken, userId: Auth.VO.UserId }),
});

export type ArticleTitleBlacklistTokenAddCommandType = v.InferOutput<
  typeof ArticleTitleBlacklistTokenAddCommand
>;
