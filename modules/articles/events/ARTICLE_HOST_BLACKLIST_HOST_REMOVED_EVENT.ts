import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT = "ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT";

export const ArticleHostBlacklistHostRemovedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT),
  payload: v.object({ host: VO.ArticleHost, userId: Auth.VO.UserId }),
});

export type ArticleHostBlacklistHostRemovedEventType = v.InferOutput<
  typeof ArticleHostBlacklistHostRemovedEvent
>;
