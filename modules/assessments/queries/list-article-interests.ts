import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as VO from "+assessments/value-objects";

export interface ListArticleInterests {
  execute(
    userId: Auth.VO.UserIdType,
    articleIds: ReadonlyArray<Articles.VO.ArticleIdType>,
  ): Promise<ReadonlyMap<Articles.VO.ArticleIdType, VO.ProbabilityType>>;
}
