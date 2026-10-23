import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import * as Assessments from "+assessments";

export type ArticleUnreadAssessments = {
  interest: Assessments.VO.ProbabilityType | null;
  band: Assessments.VO.InterestBandEnum;
};

export type ArticleUnreadItem = Articles.Queries.ArticleUnreadListItem & {
  assessments: ArticleUnreadAssessments;
};

export type ArticleUnreadResponse = { data: ReadonlyArray<ArticleUnreadItem> };

type Dependencies = {
  ListUnreadArticlesQuery: Articles.Queries.ListUnreadArticles;
  ListArticleInterestsOHQ: Assessments.OHQ.ListArticleInterestsOHQ;
};

export const ArticleListUnread =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const articles = await deps.ListUnreadArticlesQuery.execute(userId);
    const interests = await deps.ListArticleInterestsOHQ.execute(
      userId,
      articles.data.map((article) => article.id),
    );

    const data = articles.data.map((article) => {
      const interest = interests.get(article.id) ?? null;

      return {
        ...article,
        assessments: { interest, band: Assessments.Services.InterestBand.from(interest) },
      };
    });

    return Response.json({ data });
  };
