import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import type * as Sources from "+sources";
import { ArticleCues, type ArticleCuesType } from "+app/services/article-cues";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";
import { endpoint, respond } from "../endpoint";

export type ArticleUnreadItem = Articles.Queries.ArticleUnreadListItem<ArticleListSource> & {
  cues: ArticleCuesType;
};

export type ArticleUnreadResponse = {
  data: bg.Page<ArticleUnreadItem, Articles.VO.ArticleUnreadCursorType>;
  actions: { newspaperSend: bg.ActionState };
};

type Dependencies = {
  ListUnreadArticlesQuery: Articles.Queries.ListUnreadArticles<ArticleListSource>;
  ArticleAssessmentsReaderOHQ: Assessments.OHQ.ArticleAssessmentsReaderOHQ;
  SourceRareReaderOHQ: Sources.OHQ.SourceRareReaderOHQ;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
};

export const ArticleListUnread = (deps: Dependencies) =>
  endpoint({ body: { cursor: v.optional(Articles.VO.ArticleUnreadCursor) } }, async ({ body, identity }) => {
    const userId = identity.authenticatedUserId();

    const articles = await deps.ListUnreadArticlesQuery.execute(userId, {
      cursor: body.cursor,
      limit: Articles.VO.ArticleUnreadPageLimit,
    });
    const ids = articles.entries.map((article) => article.id);
    const assessments = await deps.ArticleAssessmentsReaderOHQ.read(userId, ids);
    const sourceIds = articles.entries.flatMap((article) =>
      article.source.type === Articles.VO.ArticleSourceTypeEnum.rss ? [article.source.sourceId] : [],
    );
    const rareSources = await deps.SourceRareReaderOHQ.read(userId, sourceIds);

    const entries = articles.entries.map((article) => ({
      ...article,
      cues: ArticleCues.for({
        source: article.source,
        assessments: assessments.for(article.id),
        rareSources,
      }),
    }));

    const email = await deps.NewspaperDeliveryEmailOHQ.get(userId);

    return respond<ArticleUnreadResponse>({
      data: { ...articles, entries },
      actions: {
        newspaperSend: bg.ActionState.of(Newspapers.Invariants.NewspaperDeliveryEmailIsSet.passes({ email })),
      },
    });
  });
