import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleHostBlacklistHostAddedEvent } from "../events/ARTICLE_HOST_BLACKLIST_HOST_ADDED_EVENT";
import { ArticleHostBlacklistHostIsUnique } from "../invariants/article-host-blacklist-host-is-unique";
import { ArticleHostBlacklistStream } from "../value-objects/article-host-blacklist-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleHostBlacklistHostAddedEventType>;
  GetArticleHostBlacklistHostCountQuery: Articles.Queries.GetArticleHostBlacklistHostCount;
};

export const handleArticleHostBlacklistHostAddCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleHostBlacklistHostAddCommandType) => {
    const count = await deps.GetArticleHostBlacklistHostCountQuery.execute(
      command.payload.userId,
      command.payload.host,
    );
    ArticleHostBlacklistHostIsUnique.enforce({ count });

    const event = bg.event(
      ArticleHostBlacklistHostAddedEvent,
      ArticleHostBlacklistStream.of(command.payload.userId),
      { host: command.payload.host, userId: command.payload.userId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
