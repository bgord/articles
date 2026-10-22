import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleTitleBlacklistTokenRemovedEvent } from "../events/ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVED_EVENT";
import { ArticleTitleBlacklistTokenExists } from "../invariants/article-title-blacklist-token-exists";
import { ArticleTitleBlacklistStream } from "../value-objects/article-title-blacklist-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleTitleBlacklistTokenRemovedEventType>;
  GetArticleTitleBlacklistTokenCountQuery: Articles.Queries.GetArticleTitleBlacklistTokenCount;
};

export const handleArticleTitleBlacklistTokenRemoveCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleTitleBlacklistTokenRemoveCommandType) => {
    const count = await deps.GetArticleTitleBlacklistTokenCountQuery.execute(
      command.payload.userId,
      command.payload.token,
    );
    ArticleTitleBlacklistTokenExists.enforce({ count });

    const event = bg.event(
      ArticleTitleBlacklistTokenRemovedEvent,
      ArticleTitleBlacklistStream.of(command.payload.userId),
      { token: command.payload.token, userId: command.payload.userId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
