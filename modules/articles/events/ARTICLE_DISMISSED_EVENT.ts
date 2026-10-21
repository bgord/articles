import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_DISMISSED_EVENT = "ARTICLE_DISMISSED_EVENT";

export const ArticleDismissedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_DISMISSED_EVENT),
  payload: v.object({ articleId: VO.ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleDismissedEventType = v.InferOutput<typeof ArticleDismissedEvent>;
