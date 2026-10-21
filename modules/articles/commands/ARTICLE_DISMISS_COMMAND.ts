import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "../value-objects/article-id";

// Stryker disable next-line StringLiteral
export const ARTICLE_DISMISS_COMMAND = "ARTICLE_DISMISS_COMMAND";

export const ArticleDismissCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(ARTICLE_DISMISS_COMMAND),
  payload: v.object({ articleId: ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleDismissCommandType = v.InferOutput<typeof ArticleDismissCommand>;
