import * as v from "valibot";

export const FeedNodes = v.pipe(
  v.unknown(),
  v.transform((nodes) => [nodes].flat()),
);
