import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_FAVORITE_ADDED_EVENT = "ARTICLE_FAVORITE_ADDED_EVENT";

export const ArticleFavoriteAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_FAVORITE_ADDED_EVENT),
  payload: v.object({ articleId: VO.ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleFavoriteAddedEventType = v.InferOutput<typeof ArticleFavoriteAddedEvent>;
