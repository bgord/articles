import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import type * as Sources from "+sources";
import { ArticleCues, type ArticleCuesType } from "+app/services/article-cues";
import { ArticleUnreadCursor } from "+app/services/article-unread-cursor";
import { ArticleUnreadPageLimit } from "+app/services/article-unread-page-limit";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";

export type ArticleUnreadItem = Articles.Queries.ArticleUnreadListItem<ArticleListSource> & {
  cues: ArticleCuesType;
};

export type ArticleUnreadResponse = {
  data: bg.Page<ArticleUnreadItem, Articles.Queries.ArticleUnreadCursor>;
  count: tools.IntegerNonNegativeType;
  actions: { newspaperSend: bg.ActionState };
};

type Dependencies = {
  ListUnreadArticlesQuery: Articles.Queries.ListUnreadArticles<ArticleListSource>;
  ArticleAssessmentsReaderOHQ: Assessments.OHQ.ArticleAssessmentsReaderOHQ;
  SourceRareReaderOHQ: Sources.OHQ.SourceRareReaderOHQ;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
};

export const ArticleListUnread =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const cursor = v.parse(v.optional(ArticleUnreadCursor), body["cursor"]);

    const articles = await deps.ListUnreadArticlesQuery.execute(userId, {
      cursor,
      limit: ArticleUnreadPageLimit,
    });
    const ids = articles.data.entries.map((article) => article.id);
    const assessments = await deps.ArticleAssessmentsReaderOHQ.read(userId, ids);
    const sourceIds = articles.data.entries.flatMap((article) =>
      article.source.type === Articles.VO.ArticleSourceTypeEnum.rss ? [article.source.sourceId] : [],
    );
    const rareSources = await deps.SourceRareReaderOHQ.read(userId, sourceIds);

    const entries = articles.data.entries.map((article) => ({
      ...article,
      cues: ArticleCues.for({
        source: article.source,
        assessments: assessments.for(article.id),
        rareSources,
      }),
    }));

    const email = await deps.NewspaperDeliveryEmailOHQ.get(userId);

    return Response.json({
      data: { ...articles.data, entries },
      count: articles.count,
      actions: {
        newspaperSend: bg.ActionState.of(Newspapers.Invariants.NewspaperDeliveryEmailIsSet.passes({ email })),
      },
    });
  };
