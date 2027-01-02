import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { acknowledge, endpoint } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleFavoriteRemoveCommandType>;
};

export const ArticleFavoriteRemove = (deps: Dependencies) =>
  endpoint({ params: { articleId: Articles.VO.ArticleId } }, async ({ params, identity }) => {
    const requesterId = identity.authenticatedUserId();

    const command = bg.command(
      Articles.Commands.ArticleFavoriteRemoveCommand,
      { payload: { articleId: params.articleId, requesterId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return acknowledge();
  });
