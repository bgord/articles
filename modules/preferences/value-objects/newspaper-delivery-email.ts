import type * as bg from "@bgord/bun";
import * as v from "valibot";
import { NewspaperDeliveryEmailMax } from "./newspaper-delivery-email.validation";

export const NewspaperDeliveryEmailError = {
  Type: "newspaper.delivery.email.type",
  Invalid: "newspaper.delivery.email.invalid",
};

export const NewspaperDeliveryEmail = v.pipe(
  v.string(NewspaperDeliveryEmailError.Type),
  v.maxLength(NewspaperDeliveryEmailMax, NewspaperDeliveryEmailError.Invalid),
  v.email(NewspaperDeliveryEmailError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("NewspaperDeliveryEmail"),
);

export type NewspaperDeliveryEmailType = v.InferOutput<typeof NewspaperDeliveryEmail>;

export const NewspaperDeliveryEmailPreference = {
  key: "newspaper_delivery_email",
  field: "newspaperDeliveryEmail",
  schema: NewspaperDeliveryEmail,
  default: null,
} as const satisfies bg.Preferences.VO.PreferenceDefinitionType;
