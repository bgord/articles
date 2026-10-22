import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+sources/value-objects";

export const SOURCE_REMOVED_EVENT = "SOURCE_REMOVED_EVENT";

export const SourceRemovedEvent = v.object({
  ...bg.EventEnvelopeSchema,
  name: v.literal(SOURCE_REMOVED_EVENT),
  payload: v.object({ sourceId: VO.SourceId, requesterId: Auth.VO.UserId }),
});

export type SourceRemovedEventType = v.InferOutput<typeof SourceRemovedEvent>;
