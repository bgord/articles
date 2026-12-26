import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleFavoriteRemovedEvent } from "../events/ARTICLE_FAVORITE_REMOVED_EVENT";
import { ArticleIsArchived } from "../invariants/article-is-archived";
import { ArticleIsFavorite } from "../invariants/article-is-favorite";
import { ArticleFavoriteStream } from "../value-objects/article-favorite-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleFavoriteRemovedEventType>;
  OwnedArticleFacts: Articles.Services.OwnedArticleFacts;
};

export const handleArticleFavoriteRemoveCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleFavoriteRemoveCommandType) => {
    const article = await deps.OwnedArticleFacts.get(command.payload.articleId, command.payload.requesterId);
    ArticleIsArchived.enforce({ status: article.status });
    ArticleIsFavorite.enforce({ favorite: article.favorite });

    const event = bg.event(
      ArticleFavoriteRemovedEvent,
      ArticleFavoriteStream.of(command.payload.articleId),
      { articleId: command.payload.articleId, requesterId: command.payload.requesterId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
