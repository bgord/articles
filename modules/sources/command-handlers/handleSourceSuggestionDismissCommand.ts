import type * as Sources from "+sources";

type Dependencies = { SourceSuggestionDismissals: Sources.Ports.SourceSuggestionDismissalsPort };

export const handleSourceSuggestionDismissCommand =
  (deps: Dependencies) => async (command: Sources.Commands.SourceSuggestionDismissCommandType) => {
    await deps.SourceSuggestionDismissals.dismiss(command.payload.userId, command.payload.host);
  };
