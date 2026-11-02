import type * as Sources from "+sources";

type Dependencies = { SourceSuggestions: Sources.Ports.SourceSuggestionsPort };

export const handleSourceSuggestionDismissCommand =
  (deps: Dependencies) => async (command: Sources.Commands.SourceSuggestionDismissCommandType) => {
    await deps.SourceSuggestions.dismiss(command.payload.userId, command.payload.host);
  };
