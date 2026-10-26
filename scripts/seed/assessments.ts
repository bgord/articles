import * as v from "valibot";
import type * as Articles from "+articles";
import * as Assessments from "+assessments";
import type * as Auth from "+auth";
import type { BootstrapType } from "+infra/bootstrap";

export async function setArticleInterest(
  di: BootstrapType,
  userId: Auth.VO.UserIdType,
  articleId: Articles.VO.ArticleIdType,
  probability: number,
) {
  await di.Adapters.Assessments.ArticleInterestRepository.save({
    articleId,
    userId,
    probability: v.parse(Assessments.VO.Probability, probability),
    modelVersion: v.parse(Assessments.VO.InterestModelVersion, 1),
  });
}

export async function setArticleClickbait(
  di: BootstrapType,
  userId: Auth.VO.UserIdType,
  articleId: Articles.VO.ArticleIdType,
  clickbait: boolean,
) {
  await di.Adapters.Assessments.ArticleClickbaitRepository.save({ articleId, userId, clickbait });
}
