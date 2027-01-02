import type * as Articles from "+articles";
import { endpoint, respond } from "../endpoint";

type Dependencies = { ListArticleHostBlacklistQuery: Articles.Queries.ListArticleHostBlacklist };

export const ArticleHostBlacklistList = (deps: Dependencies) =>
  endpoint({}, async ({ identity }) => {
    const userId = identity.authenticatedUserId();

    const blacklist = await deps.ListArticleHostBlacklistQuery.execute(userId);

    return respond(blacklist);
  });
