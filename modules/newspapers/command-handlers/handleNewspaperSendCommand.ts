import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import type * as Newspapers from "+newspapers";
import type * as Preferences from "+preferences";
import * as ArticlesInvariants from "+articles/invariants";
import { Newspaper } from "../aggregates/newspaper";
import { NewspaperArticleKindIsSupported } from "../invariants/newspaper-article-kind-is-supported";
import { NewspaperArticlesAreNotReserved } from "../invariants/newspaper-articles-are-not-reserved";
import { NewspaperDeliveryEmailIsSet } from "../invariants/newspaper-delivery-email-is-set";
import { NewspaperSendJobSchema } from "../jobs/NEWSPAPER_SEND_JOB";
import { NewspaperReservationWindow } from "../services/newspaper-reservation-window";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  JobDispatcher: bg.JobDispatcherPort<Newspapers.Jobs.NewspaperSendJobType>;
  GetArticleFactsOHQ: Articles.OHQ.GetArticleFactsOHQ;
  GetReservedArticleCountQuery: Newspapers.Queries.GetReservedArticleCount;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
  repo: Newspapers.Ports.NewspaperRepositoryPort;
};

export const handleNewspaperSendCommand =
  (deps: Dependencies) => async (command: Newspapers.Commands.NewspaperSendCommandType) => {
    const newspaper = Newspaper.schedule(
      command.payload.newspaperId,
      command.payload.articleIds,
      command.payload.userId,
      deps,
    );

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

    const job = bg.job(NewspaperSendJobSchema, { newspaperId: command.payload.newspaperId }, deps);

    await deps.repo.save(newspaper);
    await deps.JobDispatcher.enqueue(job);
  };
