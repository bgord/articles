import type { EnvironmentResultType } from "+infra/env";
import { createInterestModel } from "./interest-model.adapter";

export function createAssessmentsAdapters(Env: EnvironmentResultType) {
  return { InterestModel: createInterestModel(Env) };
}
