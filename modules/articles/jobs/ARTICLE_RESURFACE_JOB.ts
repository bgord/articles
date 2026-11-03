import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Auth from "+auth";

export const ARTICLE_RESURFACE_JOB = "ARTICLE_RESURFACE_JOB";

export const ArticleResurfaceJobSchema = v.object({
  ...bg.JobEnvelopeSchema,
  name: v.literal(ARTICLE_RESURFACE_JOB),
  payload: v.object({ userId: Auth.VO.UserId, day: tools.DayIsoId }),
});

export type ArticleResurfaceJobType = v.InferOutput<typeof ArticleResurfaceJobSchema>;
