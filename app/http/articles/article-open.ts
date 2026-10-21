import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleOpenCommandType>;
};

export const ArticleOpen =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const requesterId = context.identity.authenticatedUserId();
    const articleId = v.parse(Articles.VO.ArticleId, params["articleId"]);
    const target = v.parse(Articles.VO.ArticleOpenTarget, body["target"]);

    const command = bg.command(
      Articles.Commands.ArticleOpenCommand,
      { payload: { articleId, target, requesterId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
