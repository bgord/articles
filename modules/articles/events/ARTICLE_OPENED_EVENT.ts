import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_OPENED_EVENT = "ARTICLE_OPENED_EVENT";

export const ArticleOpenedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_OPENED_EVENT),
  payload: v.object({ articleId: VO.ArticleId, target: VO.ArticleOpenTarget, requesterId: Auth.VO.UserId }),
});

export type ArticleOpenedEventType = v.InferOutput<typeof ArticleOpenedEvent>;
