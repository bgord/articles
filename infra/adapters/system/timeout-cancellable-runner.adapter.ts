import * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";

export function createTimeoutCancellableRunner(Env: EnvironmentResultType): bg.TimeoutCancellableRunnerPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new bg.TimeoutCancellableRunnerBare(),
    [bg.NodeEnvironmentEnum.test]: new bg.TimeoutCancellableRunnerNoop(),
    [bg.NodeEnvironmentEnum.staging]: new bg.TimeoutCancellableRunnerBare(),
    [bg.NodeEnvironmentEnum.production]: new bg.TimeoutCancellableRunnerBare(),
  }[Env.type];
}
