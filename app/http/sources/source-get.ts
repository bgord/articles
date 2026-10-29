import type * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Assessments from "+assessments";
import * as Sources from "+sources";
import { ArticleCues, type ArticleCuesType } from "+app/services/article-cues";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";

export type SourceGetEntry = Sources.Queries.SourceArticle<ArticleListSource> & { cues: ArticleCuesType };

export type SourceGetHttpResponse = Omit<Sources.Queries.SourceGetResponse<ArticleListSource>, "articles"> & {
  articles: bg.Page<SourceGetEntry, Sources.VO.SourceArticleCursorType>;
};

type Dependencies = {
  GetSourceQuery: Sources.Queries.GetSource<ArticleListSource>;
  ArticleAssessmentsReaderOHQ: Assessments.OHQ.ArticleAssessmentsReaderOHQ;
};

export const SourceGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const sourceId = v.parse(Sources.VO.SourceId, params["sourceId"]);
    const cursor = v.parse(v.optional(Sources.VO.SourceArticleCursor), body["cursor"]);

    const source = await deps.GetSourceQuery.execute(userId, sourceId, {
      cursor,
      limit: Sources.VO.SourceArticlePageLimit,
    });

    if (!source) return new Response(null, { status: 404 });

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

    return Response.json({ ...source, articles: { ...source.articles, entries } });
  };
