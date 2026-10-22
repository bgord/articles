import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

type Dependencies = { ListArchivedArticlesQuery: Articles.Queries.ListArchivedArticles };

export const ArticleListArchive =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const status = v.parse(v.optional(Articles.VO.ArticleArchiveStatus), body["status"]);
    const search = v.parse(v.optional(Articles.VO.ArticleArchiveSearch), body["search"]);
    const before = v.parse(v.optional(Articles.VO.ArticleArchiveCursor), body["before"]);

    const articles = await deps.ListArchivedArticlesQuery.execute(userId, {
      status,
      search,
      before,
      limit: Articles.VO.ArticleArchivePageLimit,
    });

    return Response.json(articles);
  };
