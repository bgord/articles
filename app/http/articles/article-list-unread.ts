import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";

type Dependencies = { ListUnreadArticlesQuery: Articles.Queries.ListUnreadArticles };

export const ArticleListUnread =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const articles = await deps.ListUnreadArticlesQuery.execute(userId);

    return Response.json(articles);
  };
