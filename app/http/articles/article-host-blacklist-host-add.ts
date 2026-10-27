import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleHostBlacklistHostAddCommandType>;
};

export const ArticleHostBlacklistHostAdd =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const host = v.parse(Articles.VO.ArticleHost, body["host"]);

    const command = bg.command(
      Articles.Commands.ArticleHostBlacklistHostAddCommand,
      { payload: { host, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
