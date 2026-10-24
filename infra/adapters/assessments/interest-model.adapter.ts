import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type { EnvironmentResultType } from "+infra/env";
import { InterestModelBagOfWordsAdapter } from "./interest-model-bag-of-words.adapter";
import { InterestModelNoopAdapter } from "./interest-model-noop.adapter";

const config = { database: "interest-model.db" };

type Dependencies = { Clock: bg.ClockPort };

export function createInterestModel(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Assessments.Ports.InterestModelPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new InterestModelBagOfWordsAdapter(config, deps),
    [bg.NodeEnvironmentEnum.production]: new InterestModelBagOfWordsAdapter(config, deps),
  }[Env.type];
}
