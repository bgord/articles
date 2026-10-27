import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";

type Dependencies = { ListArticleHostBlacklistQuery: Articles.Queries.ListArticleHostBlacklist };

export const ArticleHostBlacklistList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const blacklist = await deps.ListArticleHostBlacklistQuery.execute(userId);

    return Response.json(blacklist);
  };
