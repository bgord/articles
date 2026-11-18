import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "../value-objects/article-id";
import { ArticleSource } from "../value-objects/article-source";
import { ArticleTitle } from "../value-objects/article-title";
import { ArticleUrlValue } from "../value-objects/article-url-value";

// Stryker disable next-line StringLiteral
export const ARTICLE_ADD_COMMAND = "ARTICLE_ADD_COMMAND";

export const ArticleAddCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(ARTICLE_ADD_COMMAND),
  payload: v.object({
    articleId: ArticleId,
    url: ArticleUrlValue,
    title: v.optional(ArticleTitle),
    commentsUrl: v.optional(ArticleUrlValue),
    source: ArticleSource,
    userId: Auth.VO.UserId,
  }),
});

export type ArticleAddCommandType = v.InferOutput<typeof ArticleAddCommand>;
