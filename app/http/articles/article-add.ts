import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleAddCommandType>;
};

export const ArticleAdd =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const articleId = v.parse(Articles.VO.ArticleId, deps.IdProvider.generate());
    const url = v.parse(Articles.VO.ArticleUrlValue, body["url"]);

    const command = bg.command(
      Articles.Commands.ArticleAddCommand,
      { payload: { articleId, url, source: { type: Articles.VO.ArticleSourceTypeEnum.web }, userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return Response.json({ id: articleId });
  };
