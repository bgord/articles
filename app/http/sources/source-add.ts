import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

export type SourceAddResponse = { id: Sources.VO.SourceIdType };

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Sources.Commands.SourceAddCommandType>;
};

export const SourceAdd =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, deps.IdProvider.generate());
    const url = v.parse(Sources.VO.SourceUrlValue, body["url"]);

    const command = bg.command(
      Sources.Commands.SourceAddCommand,
      { payload: { sourceId, url, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return Response.json({ id: sourceId });
  };
