import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "../value-objects/article-id";
import { ArticleOpenTarget } from "../value-objects/article-open-target";

// Stryker disable next-line StringLiteral
export const ARTICLE_OPEN_COMMAND = "ARTICLE_OPEN_COMMAND";

export const ArticleOpenCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_OPEN_COMMAND),
  payload: v.object({ articleId: ArticleId, target: ArticleOpenTarget, requesterId: Auth.VO.UserId }),
});

export type ArticleOpenCommandType = v.InferOutput<typeof ArticleOpenCommand>;
