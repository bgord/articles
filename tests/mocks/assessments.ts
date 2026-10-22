import * as v from "valibot";
import * as Assessments from "+assessments";
import { articleDescription, articleId, articleListItem } from "./articles";
import { correlationId, expectAnyId, revision, T0 } from "./shared";

export const articleInterest = v.parse(Assessments.VO.Probability, 0.8);

export const articleInterests = new Map([[articleId, articleInterest]]);

export const articleUnreadItem = { ...articleListItem, interest: articleInterest };

export const articleUnreadItemWithoutInterest = { ...articleListItem, interest: null };

export const interestModelVersion = v.parse(Assessments.VO.InterestModelVersion, 1);

export const articleInterestText = `example.com — Autumn comfort cat photos. ${articleDescription}`;

export const articleInterestPrediction = {
  version: interestModelVersion,
  probability: articleInterest,
} satisfies Assessments.Ports.InterestPrediction;

export const GenericArticleInterestPredictJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "ARTICLE_INTEREST_PREDICT_JOB",
  revision: revision.value,
  payload: { articleId },
} satisfies Assessments.Jobs.ArticleInterestPredictJobType;
