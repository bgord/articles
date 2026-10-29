import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import { type ArticleMarkerEnum, ArticleMarkers } from "+app/services/article-markers";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";

export type ArticleArchiveEntry = Articles.Queries.ArticleArchiveItem<ArticleListSource> & {
  assessments: Assessments.Services.ArticleAssessmentsType;
  markers: Array<ArticleMarkerEnum>;
};

export type ArticleArchiveListResponse = {
  data: bg.Page<ArticleArchiveEntry, Articles.VO.ArticleArchiveCursorType>;
};

type Dependencies = {
  ListArchivedArticlesQuery: Articles.Queries.ListArchivedArticles<ArticleListSource>;
  ArticleAssessmentsReaderOHQ: Assessments.OHQ.ArticleAssessmentsReaderOHQ;
};

export const ArticleListArchive =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const status = v.parse(v.optional(Articles.VO.ArticleArchiveStatus), body["status"]);
    const favorite = v.parse(v.optional(Articles.VO.ArticleArchiveFavorite), body["favorite"]);
    const search = v.parse(v.optional(Articles.VO.ArticleArchiveSearch), body["search"]);
    const cursor = v.parse(v.optional(Articles.VO.ArticleArchiveCursor), body["cursor"]);

    const articles = await deps.ListArchivedArticlesQuery.execute(userId, {
      status,
      favorite,
      search,
      cursor,
      limit: Articles.VO.ArticleArchivePageLimit,
    });
    const articleIds = articles.data.entries.map((article) => article.id);
    const assessments = await deps.ArticleAssessmentsReaderOHQ.read(userId, articleIds);

    const entries = articles.data.entries.map((article) => {
      const articleAssessments = assessments.for(article.id);

      return {
        ...article,
        assessments: articleAssessments,
        markers: ArticleMarkers.for({
          source: article.source,
          assessments: articleAssessments,
          rareSources: new Set(),
        }),
      };
    });

    return Response.json({ data: { ...articles.data, entries } });
  };
