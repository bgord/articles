import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import type * as Sources from "+sources";
import { type ArticleMarkerEnum, ArticleMarkers } from "+app/services/article-markers";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";

export type ArticleUnreadItem = Articles.Queries.ArticleUnreadListItem<ArticleListSource> & {
  assessments: Assessments.Services.ArticleAssessmentsType;
  markers: Array<ArticleMarkerEnum>;
};

export type ArticleUnreadResponse = {
  data: bg.Page<ArticleUnreadItem, Articles.VO.ArticleUnreadCursorType>;
  count: tools.IntegerNonNegativeType;
  actions: { newspaperSend: bg.ActionState };
};

type Dependencies = {
  ListUnreadArticlesQuery: Articles.Queries.ListUnreadArticles<ArticleListSource>;
  ArticleAssessmentsReaderOHQ: Assessments.OHQ.ArticleAssessmentsReaderOHQ;
  RareSourcesReaderOHQ: Sources.OHQ.RareSourcesReaderOHQ;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
};

export const ArticleListUnread =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const cursor = v.parse(v.optional(Articles.VO.ArticleUnreadCursor), body["cursor"]);

    const articles = await deps.ListUnreadArticlesQuery.execute(userId, {
      cursor,
      limit: Articles.VO.ArticleUnreadPageLimit,
    });
    const ids = articles.data.entries.map((article) => article.id);
    const assessments = await deps.ArticleAssessmentsReaderOHQ.read(userId, ids);
    const sourceIds = articles.data.entries.flatMap((article) =>
      article.source.type === Articles.VO.ArticleSourceTypeEnum.rss ? [article.source.sourceId] : [],
    );
    const rareSources = await deps.RareSourcesReaderOHQ.read(userId, sourceIds);

    const entries = articles.data.entries.map((article) => {
      const articleAssessments = assessments.for(article.id);

      return {
        ...article,
        assessments: articleAssessments,
        markers: ArticleMarkers.for({ source: article.source, assessments: articleAssessments, rareSources }),
      };
    });

    const email = await deps.NewspaperDeliveryEmailOHQ.get(userId);

    return Response.json({
      data: { ...articles.data, entries },
      count: articles.count,
      actions: {
        newspaperSend: bg.ActionState.of(Newspapers.Invariants.NewspaperDeliveryEmailIsSet.passes({ email })),
      },
    });
  };
