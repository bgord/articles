import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Sources.Commands.SourceRemoveCommandType>;
};

export const SourceRemove =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const requesterId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, params["sourceId"]);

    const command = bg.command(
      Sources.Commands.SourceRemoveCommand,
      { revision: context.middleware.revision.fromWeakETag(), payload: { sourceId, requesterId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
