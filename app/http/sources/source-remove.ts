import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import { acknowledge, endpoint, WeakETag } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Sources.Commands.SourceRemoveCommandType>;
};

export const SourceRemove = (deps: Dependencies) =>
  endpoint(
    { params: { sourceId: Sources.VO.SourceId }, revision: WeakETag },
    async ({ params, revision, identity }) => {
      const requesterId = identity.authenticatedUserId();

      const command = bg.command(
        Sources.Commands.SourceRemoveCommand,
        { revision, payload: { sourceId: params.sourceId, requesterId } },
        deps,
      );

      await deps.CommandBus.emit(command);

      return acknowledge();
    },
  );
