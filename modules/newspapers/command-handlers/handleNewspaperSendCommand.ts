import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Articles from "+articles";
import type * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import * as ArticlesInvariants from "+articles/invariants";
import { NewspaperScheduledEvent } from "../events/NEWSPAPER_SCHEDULED_EVENT";
import { NewspaperArticleCount } from "../invariants/newspaper-article-count";
import { NewspaperArticleKindIsSupported } from "../invariants/newspaper-article-kind-is-supported";
import { NewspaperArticlesAreDistinct } from "../invariants/newspaper-articles-are-distinct";
import { NewspaperArticlesAreNotReserved } from "../invariants/newspaper-articles-are-not-reserved";
import { NewspaperDeliveryEmailIsSet } from "../invariants/newspaper-delivery-email-is-set";
import { NewspaperSendJobSchema } from "../jobs/NEWSPAPER_SEND_JOB";
import { NewspaperReservationWindow } from "../services/newspaper-reservation-window";
import { NewspaperDeliveryChannelOptions } from "../value-objects/newspaper-delivery-channel-options";
import { NewspaperStream } from "../value-objects/newspaper-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Newspapers.Events.NewspaperScheduledEventType>;
  JobDispatcher: bg.JobDispatcherPort<Newspapers.Jobs.NewspaperSendJobType>;
  GetArticleFactsOHQ: Articles.OHQ.GetArticleFactsOHQ;
  GetReservedArticleCountQuery: Newspapers.Queries.GetReservedArticleCount;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
};

export const handleNewspaperSendCommand =
  (deps: Dependencies) => async (command: Newspapers.Commands.NewspaperSendCommandType) => {
    NewspaperArticleCount.enforce({ count: tools.Int.nonNegative(command.payload.articleIds.length) });
    NewspaperArticlesAreDistinct.enforce({ articleIds: command.payload.articleIds });

    for (const articleId of command.payload.articleIds) {
      const { article } = ArticlesInvariants.ArticleFactsExist.enforce({
        article: await deps.GetArticleFactsOHQ.execute(articleId),
      });
      ArticlesInvariants.ArticleBelongsToUser.enforce({
        userId: article.userId,
        requesterId: command.payload.userId,
      });
      ArticlesInvariants.ArticleIsUnread.enforce({ status: article.status });
      NewspaperArticleKindIsSupported.enforce({ kind: article.kind });
    }

    const since = new NewspaperReservationWindow(deps.Clock.now()).start();
    const reserved = await deps.GetReservedArticleCountQuery.execute(command.payload.articleIds, since);
    NewspaperArticlesAreNotReserved.enforce({ count: reserved });

    NewspaperDeliveryEmailIsSet.enforce({
      email: await deps.NewspaperDeliveryEmailOHQ.get(command.payload.userId),
    });

    const event = bg.event(
      NewspaperScheduledEvent,
      NewspaperStream.of(command.payload.newspaperId),
      { ...command.payload, deliveryChannel: NewspaperDeliveryChannelOptions.email },
      deps,
    );
    const job = bg.job(NewspaperSendJobSchema, { newspaperId: command.payload.newspaperId }, deps);

    await deps.EventStore.save([event]);
    await deps.JobDispatcher.enqueue(job);
  };
