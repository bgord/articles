import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type { EnvironmentResultType } from "+infra/env";
import { ClickbaitAssessorNoopAdapter } from "./clickbait-assessor-noop.adapter";

export function createClickbaitAssessor(Env: EnvironmentResultType): Assessments.Ports.ClickbaitAssessorPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new ClickbaitAssessorNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new ClickbaitAssessorNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new ClickbaitAssessorNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new ClickbaitAssessorNoopAdapter(),
  }[Env.type];
}
