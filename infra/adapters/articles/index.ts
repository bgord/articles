// cSpell:ignore metatags
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import type { EnvironmentResultType } from "+infra/env";
import { createArticleResurfaceSelection } from "./article-resurface-selection.strategy";
import { GetArticleContentQuery } from "./get-article-content.adapter";
import { GetArticleFactsQuery } from "./get-article-facts.adapter";
import { GetArticleHostBlacklistHostCountQuery } from "./get-article-host-blacklist-host-count.adapter";
import { GetArticleTitleBlacklistTokenCountQuery } from "./get-article-title-blacklist-token-count.adapter";
import { GetArticleUrlForUserCountQuery } from "./get-article-url-for-user-count.adapter";
import { GetFavoriteArticleCountQuery } from "./get-favorite-article-count.adapter";
import { GetUnreadArticleCountQuery } from "./get-unread-article-count.adapter";
import { ListArchivedArticlesQuery } from "./list-archived-articles.adapter";
import { ListArticleHostBlacklistQuery } from "./list-article-host-blacklist.adapter";
import { ListArticleResurfaceCandidatesQuery } from "./list-article-resurface-candidates.adapter";
import { ListArticleTitleBlacklistQuery } from "./list-article-title-blacklist.adapter";
import { createListUnreadArticlesQuery } from "./list-unread-articles.adapter";
import { createMetatagsScraper } from "./metatags-scraper.adapter";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Aggregates.ArticleEventType>;
  WebPageFetcher: bg.WebPageFetcherPort;
};

export function createArticlesAdapters(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    GetArticleContentQuery,
    GetArticleFactsQuery,
    GetArticleHostBlacklistHostCountQuery,
    GetArticleTitleBlacklistTokenCountQuery,
    GetArticleUrlForUserCountQuery,
    GetFavoriteArticleCountQuery,
    GetUnreadArticleCountQuery,
    ListArchivedArticlesQuery,
    ListArticleHostBlacklistQuery,
    ListArticleResurfaceCandidatesQuery,
    ArticleResurfaceSelection: createArticleResurfaceSelection(Env),
    ListArticleTitleBlacklistQuery,
    ListUnreadArticlesQuery: createListUnreadArticlesQuery(deps),
    MetatagsScraper: createMetatagsScraper(Env, deps),
    ArticleRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Articles.Aggregates.Article }, deps),
  };
}
