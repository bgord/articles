import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "../value-objects/article-id";

// Stryker disable next-line StringLiteral
export const ARTICLE_RESTORE_COMMAND = "ARTICLE_RESTORE_COMMAND";

export const ArticleRestoreCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(ARTICLE_RESTORE_COMMAND),
  payload: v.object({ articleId: ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleRestoreCommandType = v.InferOutput<typeof ArticleRestoreCommand>;
