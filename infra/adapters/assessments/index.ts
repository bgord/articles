import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleInterestRepository } from "./article-interest-repository.adapter";
import { createInterestModel } from "./interest-model.adapter";
import { ListArticleInterestsQuery } from "./list-article-interests.adapter";
import { ListInterestTrainingSamplesQuery } from "./list-interest-training-samples.adapter";

type Dependencies = { Clock: bg.ClockPort; TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createAssessmentsAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    InterestModel: createInterestModel(Env, deps),
    ArticleInterestRepository: createArticleInterestRepository(deps),
    ListArticleInterestsQuery,
    ListInterestTrainingSamplesQuery,
  };
}
