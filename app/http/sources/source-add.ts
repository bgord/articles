import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";
import { endpoint, respond } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Sources.Commands.SourceAddCommandType>;
};

export const SourceAdd = (deps: Dependencies) =>
  endpoint(
    {
      body: { url: Sources.VO.SourceUrlValue },
      rejects: [
        Sources.Invariants.SourceUrlIsUnique.message,
        Sources.Services.SourceUrlResolverError.Unresolvable,
      ],
    },
    async ({ body, identity }) => {
      const userId = identity.authenticatedUserId();
      const sourceId = v.parse(Sources.VO.SourceId, deps.IdProvider.generate());

      const command = bg.command(
        Sources.Commands.SourceAddCommand,
        { payload: { sourceId, url: body.url, userId } },
        deps,
      );

      await deps.CommandBus.emit(command);

      return respond({ id: sourceId });
    },
  );
