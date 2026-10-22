import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleInterestRepository } from "./article-interest-repository.adapter";
import { createInterestModel } from "./interest-model.adapter";
import { ListArticleInterestsQuery } from "./list-article-interests.adapter";

type Dependencies = { Clock: bg.ClockPort };

export function createAssessmentsAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    InterestModel: createInterestModel(Env),
    ArticleInterestRepository: createArticleInterestRepository(deps),
    ListArticleInterestsQuery,
  };
}
