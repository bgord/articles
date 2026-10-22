// cSpell:ignore ollama
import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type { EnvironmentResultType } from "+infra/env";
import { InterestModelNoopAdapter } from "./interest-model-noop.adapter";
import { InterestModelOllamaAdapter } from "./interest-model-ollama.adapter";

const config = {
  url: "http://127.0.0.1:11434",
  embedder: "granite-embedding:278m",
  dimensions: 768,
  database: "interest-model.db",
};

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createInterestModel(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Assessments.Ports.InterestModelPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new InterestModelOllamaAdapter(config, deps),
    [bg.NodeEnvironmentEnum.production]: new InterestModelOllamaAdapter(config, deps),
  }[Env.type];
}
