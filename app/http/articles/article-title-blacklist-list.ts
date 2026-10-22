import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";

type Dependencies = { ListArticleTitleBlacklistQuery: Articles.Queries.ListArticleTitleBlacklist };

export const ArticleTitleBlacklistList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const blacklist = await deps.ListArticleTitleBlacklistQuery.execute(userId);

    return Response.json(blacklist);
  };
