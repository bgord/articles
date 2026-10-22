import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+articles/value-objects";

export const ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT = "ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT";

export const ArticleTitleBlacklistTokenAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT),
  payload: v.object({ token: VO.ArticleTitleToken, userId: Auth.VO.UserId }),
});

export type ArticleTitleBlacklistTokenAddedEventType = v.InferOutput<
  typeof ArticleTitleBlacklistTokenAddedEvent
>;
