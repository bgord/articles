import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { endpoint, respond, WeakETag } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleDismissCommandType>;
};

export const ArticleDismiss = (deps: Dependencies) =>
  endpoint(
    { params: { articleId: Articles.VO.ArticleId }, revision: WeakETag },
    async ({ params, revision, identity }) => {
      const requesterId = identity.authenticatedUserId();

      const command = bg.command(
        Articles.Commands.ArticleDismissCommand,
        { revision, payload: { articleId: params.articleId, requesterId } },
        deps,
      );

      await deps.CommandBus.emit(command);

      return respond({ revision: revision.next().value });
    },
  );
