import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";
import { SourceId } from "../value-objects/source-id";

// Stryker disable next-line StringLiteral
export const SOURCE_REMOVE_COMMAND = "SOURCE_REMOVE_COMMAND";

export const SourceRemoveCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  revision: v.instance(tools.Revision),
  name: v.literal(SOURCE_REMOVE_COMMAND),
  payload: v.object({ sourceId: SourceId, requesterId: Auth.VO.UserId }),
});

export type SourceRemoveCommandType = v.InferOutput<typeof SourceRemoveCommand>;
