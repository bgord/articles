import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import { endpoint, respond } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleAddCommandType>;
};

export const ArticleAdd = (deps: Dependencies) =>
  endpoint(
    {
      body: { url: Articles.VO.ArticleUrlValue },
      rejects: [
        Articles.Invariants.ArticleUrlIsUniqueAmongUnread.message,
        Articles.Invariants.ArticleHostNotBlacklisted.message,
        Articles.Invariants.ArticleTitleNotBlacklisted.message,
        Articles.Ports.MetatagsScraperError.NotFound,
        Articles.Ports.MetatagsScraperError.NotHtml,
      ],
    },
    async ({ body, identity }) => {
      const userId = identity.authenticatedUserId();
      const articleId = v.parse(Articles.VO.ArticleId, deps.IdProvider.generate());

      const command = bg.command(
        Articles.Commands.ArticleAddCommand,
        {
          payload: {
            articleId,
            url: body.url,
            source: { type: Articles.VO.ArticleSourceTypeEnum.web },
            userId,
          },
        },
        deps,
      );

      await deps.CommandBus.emit(command);

      return respond({ id: articleId });
    },
  );
