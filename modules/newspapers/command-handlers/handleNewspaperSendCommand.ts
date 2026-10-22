import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Articles from "+articles";
import * as ArticlesInvariants from "+articles/invariants";
import type * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import { NewspaperScheduledEvent } from "../events/NEWSPAPER_SCHEDULED_EVENT";
import { NewspaperArticleCount } from "../invariants/newspaper-article-count";
import { NewspaperArticlesAreDistinct } from "../invariants/newspaper-articles-are-distinct";
import { NewspaperArticlesAreNotReserved } from "../invariants/newspaper-articles-are-not-reserved";
import { NewspaperDeliveryEmailIsSet } from "../invariants/newspaper-delivery-email-is-set";
import { NewspaperSendJobSchema } from "../jobs/NEWSPAPER_SEND_JOB";
import { NewspaperReservationWindow } from "../services/newspaper-reservation-window";
import { NewspaperStream } from "../value-objects/newspaper-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Newspapers.Events.NewspaperScheduledEventType>;
  JobDispatcher: bg.JobDispatcherPort<Newspapers.Jobs.NewspaperSendJobType>;
  GetArticleOwnershipQuery: Articles.Queries.GetArticleOwnership;
  GetReservedArticleCountQuery: Newspapers.Queries.GetReservedArticleCount;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
};

export const handleNewspaperSendCommand =
  (deps: Dependencies) => async (command: Newspapers.Commands.NewspaperSendCommandType) => {
    const { newspaperId, articleIds, userId } = command.payload;

    NewspaperArticleCount.enforce({ count: tools.Int.nonNegative(articleIds.length) });
    NewspaperArticlesAreDistinct.enforce({ articleIds });

    for (const articleId of articleIds) {
      const { article } = ArticlesInvariants.ArticleOwnershipExists.enforce({
        article: await deps.GetArticleOwnershipQuery.execute(articleId),
      });
      ArticlesInvariants.ArticleBelongsToUser.enforce({ userId: article.userId, requesterId: userId });
      ArticlesInvariants.ArticleIsUnread.enforce({ status: article.status });
    }

    const since = new NewspaperReservationWindow(deps.Clock.now()).start();
    const reserved = await deps.GetReservedArticleCountQuery.execute(articleIds, since);
    NewspaperArticlesAreNotReserved.enforce({ count: reserved });

    const email = await deps.NewspaperDeliveryEmailOHQ.execute(userId);
    NewspaperDeliveryEmailIsSet.enforce({ email });

    const event = bg.event(
      NewspaperScheduledEvent,
      NewspaperStream.of(newspaperId),
      { newspaperId, articleIds, userId },
      deps,
    );
    const job = bg.job(NewspaperSendJobSchema, { newspaperId }, deps);

    await deps.EventStore.save([event]);
    await deps.JobDispatcher.enqueue(job);
  };
