import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { NewspaperDeliveryEmail } from "../value-objects/newspaper-delivery-email";

// Stryker disable next-line StringLiteral
export const NEWSPAPER_DELIVERY_EMAIL_SET_COMMAND = "NEWSPAPER_DELIVERY_EMAIL_SET_COMMAND";

export const NewspaperDeliveryEmailSetCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(NEWSPAPER_DELIVERY_EMAIL_SET_COMMAND),
  payload: v.object({ userId: Auth.VO.UserId, newspaperDeliveryEmail: NewspaperDeliveryEmail }),
});

export type NewspaperDeliveryEmailSetCommandType = v.InferOutput<typeof NewspaperDeliveryEmailSetCommand>;
