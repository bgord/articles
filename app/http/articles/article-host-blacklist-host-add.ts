import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { acknowledge, endpoint } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleHostBlacklistHostAddCommandType>;
};

export const ArticleHostBlacklistHostAdd = (deps: Dependencies) =>
  endpoint({ body: { host: Articles.VO.ArticleHost } }, async ({ body, identity }) => {
    const userId = identity.authenticatedUserId();

    const command = bg.command(
      Articles.Commands.ArticleHostBlacklistHostAddCommand,
      { payload: { host: body.host, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return acknowledge();
  });
