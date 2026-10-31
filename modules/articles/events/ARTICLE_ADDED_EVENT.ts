import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_ADDED_EVENT = "ARTICLE_ADDED_EVENT";

export const ArticleAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_ADDED_EVENT),
  version: v.literal(2),
  payload: v.object({
    articleId: VO.ArticleId,
    url: VO.ArticleUrlValue,
    commentsUrl: v.optional(VO.ArticleUrlValue),
    title: v.optional(VO.ArticleTitle),
    description: v.optional(VO.ArticleDescription),
    readingTime: v.optional(tools.IntegerPositive),
    kind: v.enum(VO.ArticleKindEnum),
    source: VO.ArticleSource,
    userId: Auth.VO.UserId,
  }),
});

export type ArticleAddedEventType = v.InferOutput<typeof ArticleAddedEvent>;
