import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleHost } from "../value-objects/article-host";

// Stryker disable next-line StringLiteral
export const ARTICLE_HOST_BLACKLIST_HOST_REMOVE_COMMAND = "ARTICLE_HOST_BLACKLIST_HOST_REMOVE_COMMAND";

export const ArticleHostBlacklistHostRemoveCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_HOST_BLACKLIST_HOST_REMOVE_COMMAND),
  payload: v.object({ host: ArticleHost, userId: Auth.VO.UserId }),
});

export type ArticleHostBlacklistHostRemoveCommandType = v.InferOutput<
  typeof ArticleHostBlacklistHostRemoveCommand
>;
