// cSpell:ignore groq
import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type { EnvironmentResultType } from "+infra/env";
import { ClickbaitAssessorGroqAdapter } from "./clickbait-assessor-groq.adapter";
import { ClickbaitAssessorNoopAdapter } from "./clickbait-assessor-noop.adapter";

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createClickbaitAssessor(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Assessments.Ports.ClickbaitAssessorPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new ClickbaitAssessorNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new ClickbaitAssessorNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new ClickbaitAssessorNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new ClickbaitAssessorGroqAdapter({ apiKey: Env.GROQ_API_KEY }, deps),
  }[Env.type];
}
