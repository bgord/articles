import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { acknowledge, endpoint } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleOpenCommandType>;
};

export const ArticleOpen = (deps: Dependencies) =>
  endpoint(
    { params: { articleId: Articles.VO.ArticleId }, body: { target: Articles.VO.ArticleOpenTarget } },
    async ({ params, body, identity }) => {
      const requesterId = identity.authenticatedUserId();

      const command = bg.command(
        Articles.Commands.ArticleOpenCommand,
        { payload: { articleId: params.articleId, target: body.target, requesterId } },
        deps,
      );

      await deps.CommandBus.emit(command);

      return acknowledge();
    },
  );
