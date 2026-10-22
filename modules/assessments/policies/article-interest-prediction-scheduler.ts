import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import { ArticleInterestPredictJobSchema } from "../jobs/ARTICLE_INTEREST_PREDICT_JOB";

type AcceptedEvent = Articles.Events.ArticleAddedEventType;
type AcceptedJob = Assessments.Jobs.ArticleInterestPredictJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
};

export class ArticleInterestPredictionScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleAddedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onArticleAddedEvent(event: Articles.Events.ArticleAddedEventType) {
    const job = bg.job(ArticleInterestPredictJobSchema, { articleId: event.payload.articleId }, this.deps);

    await this.deps.JobDispatcher.enqueue(job);
  }
}
