import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Auth from "+auth";
import * as VO from "+sources/value-objects";

// Stryker disable next-line StringLiteral
export const SOURCE_SUGGESTION_DISMISS_COMMAND = "SOURCE_SUGGESTION_DISMISS_COMMAND";

export const SourceSuggestionDismissCommand = v.object({
  ...bg.CommandEnvelopeSchema,
  name: v.literal(SOURCE_SUGGESTION_DISMISS_COMMAND),
  payload: v.object({ host: VO.SourceHost, userId: Auth.VO.UserId }),
});

export type SourceSuggestionDismissCommandType = v.InferOutput<typeof SourceSuggestionDismissCommand>;
