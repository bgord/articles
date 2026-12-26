import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleOpenedEvent } from "../events/ARTICLE_OPENED_EVENT";
import { ArticleSignalsStream } from "../value-objects/article-signals-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleOpenedEventType>;
  OwnedArticleFacts: Articles.Services.OwnedArticleFacts;
};

export const handleArticleOpenCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleOpenCommandType) => {
    await deps.OwnedArticleFacts.get(command.payload.articleId, command.payload.requesterId);

    const event = bg.event(
      ArticleOpenedEvent,
      ArticleSignalsStream.of(command.payload.articleId),
      {
        articleId: command.payload.articleId,
        target: command.payload.target,
        requesterId: command.payload.requesterId,
      },
      deps,
    );

    await deps.EventStore.save([event]);
  };
