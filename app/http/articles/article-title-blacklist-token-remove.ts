import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { acknowledge, endpoint } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleTitleBlacklistTokenRemoveCommandType>;
};

export const ArticleTitleBlacklistTokenRemove = (deps: Dependencies) =>
  endpoint({ body: { token: Articles.VO.ArticleTitleToken } }, async ({ body, identity }) => {
    const userId = identity.authenticatedUserId();

    const command = bg.command(
      Articles.Commands.ArticleTitleBlacklistTokenRemoveCommand,
      { payload: { token: body.token, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return acknowledge();
  });
