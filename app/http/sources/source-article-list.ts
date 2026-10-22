import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = { ListSourceArticlesQuery: Sources.Queries.ListSourceArticles };

export const SourceArticleList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, params["sourceId"]);

    const articles = await deps.ListSourceArticlesQuery.execute(userId, sourceId);

    return Response.json(articles);
  };
