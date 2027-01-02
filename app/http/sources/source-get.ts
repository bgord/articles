import type * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Assessments from "+assessments";
import * as Sources from "+sources";
import { ArticleCues, type ArticleCuesType } from "+app/services/article-cues";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";
import { endpoint, notFound, respond } from "../endpoint";

export type SourceGetEntry = Sources.Queries.SourceArticle<ArticleListSource> & { cues: ArticleCuesType };

export type SourceGetHttpResponse = Omit<Sources.Queries.SourceGetResponse<ArticleListSource>, "articles"> & {
  articles: bg.Page<SourceGetEntry, Sources.VO.SourceArticleCursorType>;
};

type Dependencies = {
  GetSourceQuery: Sources.Queries.GetSource<ArticleListSource>;
  ArticleAssessmentsReaderOHQ: Assessments.OHQ.ArticleAssessmentsReaderOHQ;
};

export const SourceGet = (deps: Dependencies) =>
  endpoint(
    {
      params: { sourceId: Sources.VO.SourceId },
      body: { cursor: v.optional(Sources.VO.SourceArticleCursor) },
    },
    async ({ params, body, identity }) => {
      const userId = identity.authenticatedUserId();

      const source = await deps.GetSourceQuery.execute(userId, params.sourceId, {
        cursor: body.cursor,
        limit: Sources.VO.SourceArticlePageLimit,
      });

      if (!source) return notFound("source.not.found");

      const articleIds = source.articles.entries.map((article) => article.id);
      const assessments = await deps.ArticleAssessmentsReaderOHQ.read(userId, articleIds);

      const entries = source.articles.entries.map((article) => ({
        ...article,
        cues: ArticleCues.for({
          source: article.source,
          assessments: assessments.for(article.id),
          rareSources: new Set(),
        }),
      }));

      return respond<SourceGetHttpResponse>({ ...source, articles: { ...source.articles, entries } });
    },
  );
