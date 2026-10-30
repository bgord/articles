import * as v from "valibot";
import { NewspaperDeliveryChannelOptions } from "./newspaper-delivery-channel-options";

export const NewspaperDeliveryChannelError = { invalid: "newspaper.delivery.channel.invalid" };

export const NewspaperDeliveryChannel = v.enum(
  NewspaperDeliveryChannelOptions,
  NewspaperDeliveryChannelError.invalid,
);
export type NewspaperDeliveryChannelType = v.InferOutput<typeof NewspaperDeliveryChannel>;
