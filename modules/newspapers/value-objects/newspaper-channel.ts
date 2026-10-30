import * as v from "valibot";
import { NewspaperChannelOptions } from "./newspaper-channel-options";

export const NewspaperChannelError = { invalid: "newspaper.channel.invalid" };

export const NewspaperChannel = v.enum(NewspaperChannelOptions, NewspaperChannelError.invalid);
export type NewspaperChannelType = v.InferOutput<typeof NewspaperChannel>;
