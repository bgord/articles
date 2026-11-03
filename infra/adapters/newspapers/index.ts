import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleContentReader } from "./article-content-reader.adapter";
import { GetNewspaperArticlesQuery } from "./get-newspaper-articles.adapter";
import { GetNewspaperToSendQuery } from "./get-newspaper-to-send.adapter";
import { GetReservedArticleCountQuery } from "./get-reserved-article-count.adapter";
import { ListNewspapersQuery } from "./list-newspapers.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Newspapers.Aggregates.NewspaperEventType>;
  WebPageFetcher: bg.WebPageFetcherPort;
};

export function createNewspapersAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    ArticleContentReader: createArticleContentReader(Env, deps),
    GetNewspaperArticlesQuery,
    GetNewspaperToSendQuery,
    GetReservedArticleCountQuery,
    ListNewspapersQuery,
    NewspaperRepository: new bg.EventSourcedRepositoryAdapter(
      { aggregate: Newspapers.Aggregates.Newspaper },
      deps,
    ),
  };
}
