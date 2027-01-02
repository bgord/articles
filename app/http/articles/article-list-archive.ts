import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import { ArticleCues, type ArticleCuesType } from "+app/services/article-cues";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";
import { endpoint, respond } from "../endpoint";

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

export const ArticleListArchive = (deps: Dependencies) =>
  endpoint(
    {
      body: {
        status: v.optional(Articles.VO.ArticleArchiveStatus),
        favorite: v.optional(Articles.VO.ArticleArchiveFavorite),
        search: v.optional(Articles.VO.ArticleArchiveSearch),
        cursor: v.optional(Articles.VO.ArticleArchiveCursor),
      },
    },
    async ({ body, identity }) => {
      const userId = identity.authenticatedUserId();

      const articles = await deps.ListArchivedArticlesQuery.execute(userId, {
        ...body,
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

      return respond<ArticleArchiveListResponse>({
        data: { ...articles.data, entries },
        count: articles.count,
      });
    },
  );
