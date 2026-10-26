// cSpell:ignore clickbaits
import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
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
  data: ReadonlyArray<ArticleUnreadItem>;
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
    const userId = context.identity.authenticatedUserId();

    const articles = await deps.ListUnreadArticlesQuery.execute(userId);
    const articleIds = articles.data.map((article) => article.id);
    const interests = await deps.ListArticleInterestsOHQ.execute(userId, articleIds);
    const clickbaits = await deps.ListArticleClickbaitsOHQ.execute(userId, articleIds);

    const data = articles.data.map((article) => {
      const interest = interests.get(article.id) ?? null;
      const clickbait = clickbaits.get(article.id) ?? null;

      return {
        ...article,
        assessments: { interest, band: Assessments.Services.InterestBand.from(interest), clickbait },
      };
    });

    const email = await deps.NewspaperDeliveryEmailOHQ.get(userId);

    return Response.json({
      data,
      actions: {
        newspaperSend: bg.ActionState.of(Newspapers.Invariants.NewspaperDeliveryEmailIsSet.passes({ email })),
      },
    });
  };
