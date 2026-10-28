// cSpell:ignore clickbaits
import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleClickbaitRepository } from "./article-clickbait-repository.adapter";
import { createArticleInterestRepository } from "./article-interest-repository.adapter";
import { createClickbaitAssessor } from "./clickbait-assessor.adapter";
import { createInterestModel } from "./interest-model.adapter";
import { ListArticleClickbaitsQuery } from "./list-article-clickbaits.adapter";
import { ListArticleInterestsQuery } from "./list-article-interests.adapter";
import { ListInterestTrainingArticlesQuery } from "./list-interest-training-articles.adapter";

type Dependencies = { Clock: bg.ClockPort; TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createAssessmentsAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    InterestModel: createInterestModel(Env, deps),
    ArticleInterestRepository: createArticleInterestRepository(deps),
    ClickbaitAssessor: createClickbaitAssessor(Env, deps),
    ArticleClickbaitRepository: createArticleClickbaitRepository(deps),
    ListArticleInterestsQuery,
    ListArticleClickbaitsQuery,
    ListInterestTrainingArticlesQuery,
  };
}
