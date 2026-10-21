import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { ArticleOpenedEvent } from "../events/ARTICLE_OPENED_EVENT";
import { ArticleBelongsToUser } from "../invariants/article-belongs-to-user";
import { ArticleExists } from "../invariants/article-exists";
import { ArticleSignalsStream } from "../value-objects/article-signals-stream";
import { ArticleStatusEnum } from "../value-objects/article-status";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Events.ArticleOpenedEventType>;
  GetArticleOwnershipQuery: Articles.Queries.GetArticleOwnership;
};

export const handleArticleOpenCommand =
  (deps: Dependencies) => async (command: Articles.Commands.ArticleOpenCommandType) => {
    const article = await deps.GetArticleOwnershipQuery.execute(command.payload.articleId);

    ArticleExists.enforce({ status: article?.status ?? ArticleStatusEnum.initial });
    ArticleBelongsToUser.enforce({ userId: article?.userId, requesterId: command.payload.requesterId });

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
