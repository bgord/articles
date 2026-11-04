import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import { ArticleCues, type ArticleCuesType } from "+app/services/article-cues";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";

export type ArticleArchiveEntry = Articles.Queries.ArticleArchiveItem<ArticleListSource> & {
  cues: ArticleCuesType;
};

export type ArticleArchiveListResponse = {
  data: bg.Page<ArticleArchiveEntry, Articles.VO.ArticleArchiveCursorType>;
  count: tools.IntegerNonNegativeType;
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

    const entries = articles.data.entries.map((article) => ({
      ...article,
      cues: ArticleCues.for({
        source: article.source,
        assessments: assessments.for(article.id),
        rareSources: new Set(),
      }),
    }));

    return Response.json({ data: { ...articles.data, entries }, count: articles.count });
  };
