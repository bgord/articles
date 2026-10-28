import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleFavoriteAddedEvent } from "../events/ARTICLE_FAVORITE_ADDED_EVENT";
import { ArticleBelongsToUser } from "../invariants/article-belongs-to-user";
import { ArticleIsArchived } from "../invariants/article-is-archived";
import { ArticleIsNotFavorite } from "../invariants/article-is-not-favorite";
import { ArticleOwnershipExists } from "../invariants/article-ownership-exists";
import { ArticleFavoriteStream } from "../value-objects/article-favorite-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleFavoriteAddedEventType>;
  GetArticleOwnershipQuery: Articles.Queries.GetArticleOwnership;
};

export const handleArticleFavoriteAddCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleFavoriteAddCommandType) => {
    const { article } = ArticleOwnershipExists.enforce({
      article: await deps.GetArticleOwnershipQuery.execute(command.payload.articleId),
    });
    ArticleBelongsToUser.enforce({ userId: article.userId, requesterId: command.payload.requesterId });
    ArticleIsArchived.enforce({ status: article.status });
    ArticleIsNotFavorite.enforce({ favorite: article.favorite });

    const event = bg.event(
      ArticleFavoriteAddedEvent,
      ArticleFavoriteStream.of(command.payload.articleId),
      { articleId: command.payload.articleId, requesterId: command.payload.requesterId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
