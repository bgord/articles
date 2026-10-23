import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_ADDED_EVENT = "ARTICLE_ADDED_EVENT";

export const ArticleAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_ADDED_EVENT),
  payload: v.object({
    articleId: VO.ArticleId,
    url: VO.ArticleUrlValue,
    title: v.optional(VO.ArticleTitle),
    description: v.optional(VO.ArticleDescription),
    readingTime: v.optional(VO.ArticleReadingTime),
    source: VO.ArticleSource,
    userId: Auth.VO.UserId,
  }),
});

export type ArticleAddedEventType = v.InferOutput<typeof ArticleAddedEvent>;
