import * as bg from "@bgord/bun";
import * as v from "valibot";
import { ArticleId } from "+articles/value-objects";
import * as Auth from "+auth";
import { NewspaperId } from "../value-objects/newspaper-id";

// Stryker disable next-line StringLiteral
export const NEWSPAPER_SEND_COMMAND = "NEWSPAPER_SEND_COMMAND";

export const NewspaperSendCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(NEWSPAPER_SEND_COMMAND),
  payload: v.object({ newspaperId: NewspaperId, articleIds: v.array(ArticleId), userId: Auth.VO.UserId }),
});

export type NewspaperSendCommandType = v.InferOutput<typeof NewspaperSendCommand>;
