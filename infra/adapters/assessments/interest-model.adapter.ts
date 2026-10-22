import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type { EnvironmentResultType } from "+infra/env";
import { InterestModelNoopAdapter } from "./interest-model-noop.adapter";

export function createInterestModel(Env: EnvironmentResultType): Assessments.Ports.InterestModelPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new InterestModelNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new InterestModelNoopAdapter(),
  }[Env.type];
}
