import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleHostBlacklistHostRemovedEvent } from "../events/ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT";
import { ArticleHostBlacklistHostExists } from "../invariants/article-host-blacklist-host-exists";
import { ArticleHostBlacklistStream } from "../value-objects/article-host-blacklist-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleHostBlacklistHostRemovedEventType>;
  GetArticleHostBlacklistHostCountQuery: Articles.Queries.GetArticleHostBlacklistHostCount;
};

export const handleArticleHostBlacklistHostRemoveCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleHostBlacklistHostRemoveCommandType) => {
    const count = await deps.GetArticleHostBlacklistHostCountQuery.execute(
      command.payload.userId,
      command.payload.host,
    );
    ArticleHostBlacklistHostExists.enforce({ count });

    const event = bg.event(
      ArticleHostBlacklistHostRemovedEvent,
      ArticleHostBlacklistStream.of(command.payload.userId),
      { host: command.payload.host, userId: command.payload.userId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
