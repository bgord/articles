import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleFavoriteAddedEvent } from "../events/ARTICLE_FAVORITE_ADDED_EVENT";
import { ArticleIsArchived } from "../invariants/article-is-archived";
import { ArticleIsNotFavorite } from "../invariants/article-is-not-favorite";
import { ArticleFavoriteStream } from "../value-objects/article-favorite-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleFavoriteAddedEventType>;
  OwnedArticleFacts: Articles.Services.OwnedArticleFacts;
};

export const handleArticleFavoriteAddCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleFavoriteAddCommandType) => {
    const article = await deps.OwnedArticleFacts.get(command.payload.articleId, command.payload.requesterId);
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
