import type * as Articles from "+articles";
import { endpoint, respond } from "../endpoint";

type Dependencies = { ListArticleTitleBlacklistQuery: Articles.Queries.ListArticleTitleBlacklist };

export const ArticleTitleBlacklistList = (deps: Dependencies) =>
  endpoint({}, async ({ identity }) => {
    const userId = identity.authenticatedUserId();

    const blacklist = await deps.ListArticleTitleBlacklistQuery.execute(userId);

    return respond(blacklist);
  });
