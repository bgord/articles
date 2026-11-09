import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";

// Stryker disable next-line StringLiteral
export const APP_OPEN_COMMAND = "APP_OPEN_COMMAND";

export const AppOpenCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(APP_OPEN_COMMAND),
  payload: v.object({ userId: Auth.VO.UserId }),
});

export type AppOpenCommandType = v.InferOutput<typeof AppOpenCommand>;
