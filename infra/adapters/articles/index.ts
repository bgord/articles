// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import type * as System from "+system";
import type { EnvironmentResultType } from "+infra/env";
import { GetArticleContentQuery } from "./get-article-content.adapter";
import { GetArticleOwnershipQuery } from "./get-article-ownership.adapter";
import { GetArticleTitleBlacklistTokenCountQuery } from "./get-article-title-blacklist-token-count.adapter";
import { GetArticleUrlForOwnerCountQuery } from "./get-article-url-for-owner-count.adapter";
import { GetUnreadArticleCountQuery } from "./get-unread-article-count.adapter";
import { ListArchivedArticlesQuery } from "./list-archived-articles.adapter";
import { ListArticleTitleBlacklistQuery } from "./list-article-title-blacklist.adapter";
import { createListUnreadArticlesQuery } from "./list-unread-articles.adapter";
import { createMetatagsScraper } from "./metatags-scraper.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Aggregates.ArticleEventType>;
  WebPageFetcher: System.Ports.WebPageFetcherPort;
};

export function createArticlesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    GetArticleContentQuery,
    GetArticleOwnershipQuery,
    GetArticleTitleBlacklistTokenCountQuery,
    GetArticleUrlForOwnerCountQuery,
    GetUnreadArticleCountQuery,
    ListArchivedArticlesQuery,
    ListArticleTitleBlacklistQuery,
    ListUnreadArticlesQuery: createListUnreadArticlesQuery(deps),
    MetatagsScraper: createMetatagsScraper(Env, deps),
    ArticleRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Articles.Aggregates.Article }, deps),
  };
}
