import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";

export const ARTICLE_CLICKBAIT_ASSESS_JOB = "ARTICLE_CLICKBAIT_ASSESS_JOB";

export const ArticleClickbaitAssessJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(ARTICLE_CLICKBAIT_ASSESS_JOB),
  payload: v.object({ articleId: Articles.VO.ArticleId }),
});

export type ArticleClickbaitAssessJobType = v.InferOutput<typeof ArticleClickbaitAssessJobSchema>;
