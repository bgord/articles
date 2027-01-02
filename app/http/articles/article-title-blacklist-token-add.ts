import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { acknowledge, endpoint } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleTitleBlacklistTokenAddCommandType>;
};

export const ArticleTitleBlacklistTokenAdd = (deps: Dependencies) =>
  endpoint({ body: { token: Articles.VO.ArticleTitleToken } }, async ({ body, identity }) => {
    const userId = identity.authenticatedUserId();

    const command = bg.command(
      Articles.Commands.ArticleTitleBlacklistTokenAddCommand,
      { payload: { token: body.token, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return acknowledge();
  });
