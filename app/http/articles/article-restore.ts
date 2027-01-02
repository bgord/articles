import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { acknowledge, endpoint, WeakETag } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleRestoreCommandType>;
};

export const ArticleRestore = (deps: Dependencies) =>
  endpoint(
    { params: { articleId: Articles.VO.ArticleId }, revision: WeakETag },
    async ({ params, revision, identity }) => {
      const requesterId = identity.authenticatedUserId();

      const command = bg.command(
        Articles.Commands.ArticleRestoreCommand,
        { revision, payload: { articleId: params.articleId, requesterId } },
        deps,
      );

      await deps.CommandBus.emit(command);

      return acknowledge();
    },
  );
