import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import type { ArticleUnreadAssessments } from "./article-list-unread";

export type ArticleArchiveEntry = Articles.Queries.ArticleArchiveItem & {
  assessments: ArticleUnreadAssessments;
};

export type ArticleArchiveListResponse = {
  data: { entries: ReadonlyArray<ArticleArchiveEntry>; next: Articles.VO.ArticleArchiveCursorType | null };
};

type Dependencies = {
  ListArchivedArticlesQuery: Articles.Queries.ListArchivedArticles;
  ListArticleInterestsOHQ: Assessments.OHQ.ListArticleInterestsOHQ;
};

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
    const interests = await deps.ListArticleInterestsOHQ.execute(
      userId,
      articles.data.entries.map((article) => article.id),
    );

    const entries = articles.data.entries.map((article) => {
      const interest = interests.get(article.id) ?? null;

      return {
        ...article,
        assessments: { interest, band: Assessments.Services.InterestBand.from(interest) },
      };
    });

    return Response.json({ data: { ...articles.data, entries } });
  };
