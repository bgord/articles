import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";
import { NewspaperId } from "+newspapers/value-objects";

export const ARTICLE_DELIVERED_EVENT = "ARTICLE_DELIVERED_EVENT";

export const ArticleDeliveredEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_DELIVERED_EVENT),
  payload: v.object({ articleId: VO.ArticleId, newspaperId: NewspaperId, requesterId: Auth.VO.UserId }),
});

export type ArticleDeliveredEventType = v.InferOutput<typeof ArticleDeliveredEvent>;
