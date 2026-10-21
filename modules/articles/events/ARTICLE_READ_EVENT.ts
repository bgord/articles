import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_READ_EVENT = "ARTICLE_READ_EVENT";

export const ArticleReadEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_READ_EVENT),
  payload: v.object({ articleId: VO.ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleReadEventType = v.InferOutput<typeof ArticleReadEvent>;
