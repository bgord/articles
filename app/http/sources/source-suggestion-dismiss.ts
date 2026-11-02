import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Sources.Commands.SourceSuggestionDismissCommandType>;
};

export const SourceSuggestionDismiss =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const host = v.parse(Sources.VO.SourceHost, body["host"]);

    const command = bg.command(
      Sources.Commands.SourceSuggestionDismissCommand,
      { payload: { host, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
