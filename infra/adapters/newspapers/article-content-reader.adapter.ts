import * as bg from "@bgord/bun";
import type * as Newspapers from "+newspapers";
import type * as System from "+system";
import type { EnvironmentResultType } from "+infra/env";
import { ArticleContentReaderNoopAdapter } from "./article-content-reader-noop.adapter";
import { ArticleContentReaderReadabilityAdapter } from "./article-content-reader-readability.adapter";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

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
