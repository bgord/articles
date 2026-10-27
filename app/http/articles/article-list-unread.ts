// cSpell:ignore clickbaits
import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";

export type ArticleAssessments = {
  interest: Assessments.VO.ProbabilityType | null;
  band: Assessments.VO.InterestBandEnum;
  clickbait: boolean | null;
};

export type ArticleUnreadItem = Articles.Queries.ArticleUnreadListItem & {
  assessments: ArticleAssessments;
};

export type ArticleUnreadResponse = {
  data: bg.Page<ArticleUnreadItem, Articles.VO.ArticleUnreadCursorType>;
  count: tools.IntegerNonNegativeType;
  actions: { newspaperSend: bg.ActionState };
};

type Dependencies = {
  ListUnreadArticlesQuery: Articles.Queries.ListUnreadArticles;
  ListArticleInterestsOHQ: Assessments.OHQ.ListArticleInterestsOHQ;
  ListArticleClickbaitsOHQ: Assessments.OHQ.ListArticleClickbaitsOHQ;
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
    const interests = await deps.ListArticleInterestsOHQ.execute(userId, ids);
    const clickbaits = await deps.ListArticleClickbaitsOHQ.execute(userId, ids);

    const entries = articles.data.entries.map((article) => {
      const interest = interests.get(article.id) ?? null;

      return {
        ...article,
        assessments: {
          interest,
          band: Assessments.Services.InterestBand.from(interest),
          clickbait: clickbaits.get(article.id) ?? null,
        },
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
