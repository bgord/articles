import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+sources/value-objects";

export const SOURCE_ADDED_EVENT = "SOURCE_ADDED_EVENT";

export const SourceAddedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(SOURCE_ADDED_EVENT),
  payload: v.object({ sourceId: VO.SourceId, url: VO.SourceUrlValue, userId: Auth.VO.UserId }),
});

export type SourceAddedEventType = v.InferOutput<typeof SourceAddedEvent>;
