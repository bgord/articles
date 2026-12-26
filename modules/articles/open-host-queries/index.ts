import type * as Queries from "+articles/queries";
import type { OwnedArticleFacts } from "+articles/services/owned-article-facts";

export type ArticleContent = Queries.ArticleContent;

export type ArticleListItem<Source> = Queries.ArticleListItem<Source>;

export type GetArticleContentOHQ = Queries.GetArticleContent;

export type GetFavoriteArticleCountOHQ = Queries.GetFavoriteArticleCount;

export type GetUnreadArticleCountOHQ = Queries.GetUnreadArticleCount;

export type OwnedArticleFactsOHQ = OwnedArticleFacts;
