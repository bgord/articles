import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import { SourceId } from "../value-objects/source-id";
import { SourceUrl } from "../value-objects/source-url";

// Stryker disable next-line StringLiteral
export const SOURCE_ADD_COMMAND = "SOURCE_ADD_COMMAND";

export const SourceAddCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(SOURCE_ADD_COMMAND),
  payload: v.object({ sourceId: SourceId, url: SourceUrl, userId: Auth.VO.UserId }),
});

export type SourceAddCommandType = v.InferOutput<typeof SourceAddCommand>;
