import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { ArticleId } from "+articles/value-objects";
import { NewspaperDeliveryChannel } from "../value-objects/newspaper-delivery-channel";
import { NewspaperId } from "../value-objects/newspaper-id";

export const NEWSPAPER_SCHEDULED_EVENT = "NEWSPAPER_SCHEDULED_EVENT";

export const NewspaperScheduledEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(NEWSPAPER_SCHEDULED_EVENT),
  version: v.literal(2),
  payload: v.object({
    newspaperId: NewspaperId,
    articleIds: v.array(ArticleId),
    userId: Auth.VO.UserId,
    deliveryChannel: NewspaperDeliveryChannel,
  }),
});

export type NewspaperScheduledEventType = v.InferOutput<typeof NewspaperScheduledEvent>;
