import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type { EnvironmentResultType } from "+infra/env";
import { InterestModelBagOfWordsAdapter } from "./interest-model-bag-of-words.adapter";
import { InterestModelNoopAdapter } from "./interest-model-noop.adapter";
import type { InterestModelBagOfWords } from "./interest-model-trainer";

const config = { database: "interest-model.db" };

type Dependencies = { Clock: bg.ClockPort };

export function createInterestModel(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Assessments.Ports.InterestModelPort<InterestModelBagOfWords> {
  if (Env.type === bg.NodeEnvironmentEnum.production) return new InterestModelBagOfWordsAdapter(config, deps);

  return new InterestModelNoopAdapter<InterestModelBagOfWords>();
}
