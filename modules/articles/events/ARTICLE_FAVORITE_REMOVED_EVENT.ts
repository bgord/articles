import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_FAVORITE_REMOVED_EVENT = "ARTICLE_FAVORITE_REMOVED_EVENT";

export const ArticleFavoriteRemovedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_FAVORITE_REMOVED_EVENT),
  payload: v.object({ articleId: VO.ArticleId, requesterId: Auth.VO.UserId }),
});

export type ArticleFavoriteRemovedEventType = v.InferOutput<typeof ArticleFavoriteRemovedEvent>;
