import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { SourceCrawlRejectionsInMemoryAdapter } from "./source-crawl-rejections-in-memory.adapter";
import { SourceCrawlRejectionsNoopAdapter } from "./source-crawl-rejections-noop.adapter";

export function createSourceCrawlRejections(
  Env: EnvironmentResultType,
): Sources.Ports.SourceCrawlRejectionsPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new SourceCrawlRejectionsNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new SourceCrawlRejectionsNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new SourceCrawlRejectionsNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new SourceCrawlRejectionsInMemoryAdapter(),
  }[Env.type];
}
