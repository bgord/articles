import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";

export type ArticleDismissResponse = { revision: tools.RevisionValueType };

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleDismissCommandType>;
};

export const ArticleDismiss =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const requesterId = context.identity.authenticatedUserId();
    const articleId = v.parse(Articles.VO.ArticleId, params["articleId"]);

    const revision = context.middleware.revision.fromWeakETag();

    const command = bg.command(
      Articles.Commands.ArticleDismissCommand,
      { revision, payload: { articleId, requesterId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return Response.json({ revision: revision.next().value });
  };
