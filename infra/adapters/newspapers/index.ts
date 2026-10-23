import type * as System from "+system";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleContentReader } from "./article-content-reader.adapter";
import { GetNewspaperToSendQuery } from "./get-newspaper-to-send.adapter";
import { GetReservedArticleCountQuery } from "./get-reserved-article-count.adapter";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export function createNewspapersAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    ArticleContentReader: createArticleContentReader(Env, deps),
    GetNewspaperToSendQuery,
    GetReservedArticleCountQuery,
  };
}
