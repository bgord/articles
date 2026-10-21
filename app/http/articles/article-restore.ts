import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleRestoreCommandType>;
};

export const ArticleRestore =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const requesterId = context.identity.authenticatedUserId();
    const articleId = v.parse(Articles.VO.ArticleId, params["articleId"]);

    const command = bg.command(
      Articles.Commands.ArticleRestoreCommand,
      { revision: context.middleware.revision.fromWeakETag(), payload: { articleId, requesterId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
