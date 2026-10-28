// cSpell:ignore clickbaits
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Queries from "+assessments/queries";
import { ArticleAssessments } from "./article-assessments";

type Dependencies = {
  ListArticleInterestsQuery: Queries.ListArticleInterests;
  ListArticleClickbaitsQuery: Queries.ListArticleClickbaits;
};

export class ArticleAssessmentsReader {
  constructor(private readonly deps: Dependencies) {}

  async read(
    userId: Auth.VO.UserIdType,
    articleIds: ReadonlyArray<Articles.VO.ArticleIdType>,
  ): Promise<ArticleAssessments> {
    const interests = await this.deps.ListArticleInterestsQuery.execute(userId, articleIds);
    const clickbaits = await this.deps.ListArticleClickbaitsQuery.execute(userId, articleIds);

    return new ArticleAssessments(interests, clickbaits);
  }
}
