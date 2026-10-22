import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "+articles/value-objects";
import { NewspaperId } from "../value-objects/newspaper-id";

export const NEWSPAPER_SENT_EVENT = "NEWSPAPER_SENT_EVENT";

export const NewspaperSentEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(NEWSPAPER_SENT_EVENT),
  payload: v.object({ newspaperId: NewspaperId, articleIds: v.array(ArticleId), userId: Auth.VO.UserId }),
});

export type NewspaperSentEventType = v.InferOutput<typeof NewspaperSentEvent>;
