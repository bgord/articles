import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import { ArticleResurfaceSchedule } from "../invariants/article-resurface-schedule";
import { ArticleResurfaceJobSchema } from "../jobs/ARTICLE_RESURFACE_JOB";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType;
type AcceptedJob = Articles.Jobs.ArticleResurfaceJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  Logger: bg.LoggerPort;
  UserDirectoryOHQ: Auth.OHQ.UserDirectoryOHQ;
};

export class ArticleResurfaceScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(event: bg.System.Events.HourHasPassedEventType) {
    if (!ArticleResurfaceSchedule.passes({ timestamp: event.payload.timestamp })) return;

    const day = tools.Day.fromTimestampValue(event.payload.timestamp).toIsoId();

    const userIds = await this.deps.UserDirectoryOHQ.listActiveUserIds();

    for (const userId of userIds) {
      const job = bg.job(ArticleResurfaceJobSchema, { userId, day }, this.deps);

      try {
        await this.deps.JobDispatcher.enqueue(job);
      } catch (error) {
        this.deps.Logger.error({
          message: "Article resurface job enqueue failed",
          component: "articles",
          operation: "article_resurface_scheduler_on_hour_has_passed_event",
          error,
          correlationId: event.correlationId,
          metadata: { userId, day },
        });
      }
    }
  }
}
