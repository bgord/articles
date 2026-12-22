import * as tools from "@bgord/tools";
import * as v from "valibot";

export const FeedItemPublishedAtError = {
  Type: "source.feed.item.published.at.type",
  Invalid: "source.feed.item.published.at.invalid",
};

export const FeedItemPublishedAt = v.pipe(
  v.string(FeedItemPublishedAtError.Type),
  v.trim(),
  // eslint-disable-next-line no-restricted-globals
  v.transform((value) => Date.parse(value)),
  v.check((value) => !Number.isNaN(value), FeedItemPublishedAtError.Invalid),
  tools.TimestampValue,
);

export type FeedItemPublishedAtType = v.InferOutput<typeof FeedItemPublishedAt>;
