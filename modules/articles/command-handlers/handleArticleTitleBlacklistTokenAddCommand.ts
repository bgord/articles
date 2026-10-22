import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleTitleBlacklistTokenAddedEvent } from "../events/ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT";
import { ArticleTitleBlacklistTokenIsUnique } from "../invariants/article-title-blacklist-token-is-unique";
import { ArticleTitleBlacklistStream } from "../value-objects/article-title-blacklist-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleTitleBlacklistTokenAddedEventType>;
  GetArticleTitleBlacklistTokenCountQuery: Articles.Queries.GetArticleTitleBlacklistTokenCount;
};

export const handleArticleTitleBlacklistTokenAddCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleTitleBlacklistTokenAddCommandType) => {
    const count = await deps.GetArticleTitleBlacklistTokenCountQuery.execute(
      command.payload.userId,
      command.payload.token,
    );
    ArticleTitleBlacklistTokenIsUnique.enforce({ count });

    const event = bg.event(
      ArticleTitleBlacklistTokenAddedEvent,
      ArticleTitleBlacklistStream.of(command.payload.userId),
      { token: command.payload.token, userId: command.payload.userId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
