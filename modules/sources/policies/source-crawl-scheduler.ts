import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import { SourceCrawlJobSchema } from "../jobs/SOURCE_CRAWL_JOB";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType;
type AcceptedJob = Sources.Jobs.SourceCrawlJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  Logger: bg.LoggerPort;
  ListActiveSourceIdsQuery: Sources.Queries.ListActiveSourceIds;
};

export class SourceCrawlScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(event: bg.System.Events.HourHasPassedEventType) {
    const sourceIds = await this.deps.ListActiveSourceIdsQuery.execute();

    for (const sourceId of sourceIds) {
      const job = bg.job(SourceCrawlJobSchema, { sourceId }, this.deps);

      try {
        await this.deps.JobDispatcher.enqueue(job);
      } catch (error) {
        this.deps.Logger.error({
          message: "Source crawl job enqueue failed",
          component: "sources",
          operation: "source_crawl_scheduler_on_hour_has_passed_event",
          error,
          correlationId: event.correlationId,
          metadata: { sourceId },
        });
      }
    }
  }
}
