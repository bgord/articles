import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleTitleBlacklistTokenAddCommandType>;
};

export const ArticleTitleBlacklistTokenAdd =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const token = v.parse(Articles.VO.ArticleTitleToken, body["token"]);

    const command = bg.command(
      Articles.Commands.ArticleTitleBlacklistTokenAddCommand,
      { payload: { token, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
