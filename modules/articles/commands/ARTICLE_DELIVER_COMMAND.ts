import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { NewspaperId } from "+newspapers/value-objects";
import { ArticleId } from "../value-objects/article-id";

// Stryker disable next-line StringLiteral
export const ARTICLE_DELIVER_COMMAND = "ARTICLE_DELIVER_COMMAND";

export const ArticleDeliverCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_DELIVER_COMMAND),
  payload: v.object({ articleId: ArticleId, newspaperId: NewspaperId, requesterId: Auth.VO.UserId }),
});

export type ArticleDeliverCommandType = v.InferOutput<typeof ArticleDeliverCommand>;
