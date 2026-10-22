import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

export const ARTICLE_INTEREST_PREDICT_JOB = "ARTICLE_INTEREST_PREDICT_JOB";

export const ArticleInterestPredictJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(ARTICLE_INTEREST_PREDICT_JOB),
  payload: v.object({ articleId: Articles.VO.ArticleId }),
});

export type ArticleInterestPredictJobType = v.InferOutput<typeof ArticleInterestPredictJobSchema>;
