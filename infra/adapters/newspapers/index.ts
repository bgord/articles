import type * as bg from "@bgord/bun";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleContentReader } from "./article-content-reader.adapter";
import { GetNewspaperArticlesQuery } from "./get-newspaper-articles.adapter";
import { GetNewspaperToSendQuery } from "./get-newspaper-to-send.adapter";
import { GetReservedArticleCountQuery } from "./get-reserved-article-count.adapter";
import { ListNewspapersQuery } from "./list-newspapers.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createNewspapersAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    ArticleContentReader: createArticleContentReader(Env, deps),
    GetNewspaperArticlesQuery,
    GetNewspaperToSendQuery,
    GetReservedArticleCountQuery,
    ListNewspapersQuery,
  };
}
