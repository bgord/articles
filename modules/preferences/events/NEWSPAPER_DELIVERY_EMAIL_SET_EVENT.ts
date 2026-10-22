import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { NewspaperDeliveryEmail } from "../value-objects/newspaper-delivery-email";

export const NEWSPAPER_DELIVERY_EMAIL_SET_EVENT = "NEWSPAPER_DELIVERY_EMAIL_SET_EVENT";

export const NewspaperDeliveryEmailSetEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(NEWSPAPER_DELIVERY_EMAIL_SET_EVENT),
  payload: v.object({ userId: Auth.VO.UserId, newspaperDeliveryEmail: NewspaperDeliveryEmail }),
});

export type NewspaperDeliveryEmailSetEventType = v.InferOutput<typeof NewspaperDeliveryEmailSetEvent>;
