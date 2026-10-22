import * as bg from "@bgord/bun";
import type * as Newspapers from "+newspapers";
import type { EnvironmentResultType } from "+infra/env";
import { ArticleContentReaderNoopAdapter } from "./article-content-reader-noop.adapter";
import { ArticleContentReaderReadabilityAdapter } from "./article-content-reader-readability.adapter";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export function createArticleContentReader(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Newspapers.Ports.ArticleContentReaderPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new ArticleContentReaderReadabilityAdapter(deps),
    [bg.NodeEnvironmentEnum.test]: new ArticleContentReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new ArticleContentReaderReadabilityAdapter(deps),
    [bg.NodeEnvironmentEnum.production]: new ArticleContentReaderReadabilityAdapter(deps),
  }[Env.type];
}
