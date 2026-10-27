import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import { SOURCE_ADDED_EVENT } from "../events/SOURCE_ADDED_EVENT";
import { SourceCrawlJobSchema } from "../jobs/SOURCE_CRAWL_JOB";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType | Sources.Events.SourceAddedEventType;
type AcceptedJob = Sources.Jobs.SourceCrawlJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListActiveSourceIdsQuery: Sources.Queries.ListActiveSourceIds;
};

export class SourceCrawlScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
    deps.EventBus.on(SOURCE_ADDED_EVENT, deps.EventHandler.handle(this.onSourceAddedEvent.bind(this)));
  }
  // Stryker restore all

  async onHourHasPassedEvent(_event: bg.System.Events.HourHasPassedEventType) {
    const sourceIds = await this.deps.ListActiveSourceIdsQuery.execute();

    for (const sourceId of sourceIds) {
      const job = bg.job(SourceCrawlJobSchema, { sourceId }, this.deps);

      await this.deps.JobDispatcher.enqueue(job);
    }
  }

  async onSourceAddedEvent(event: Sources.Events.SourceAddedEventType) {
    const job = bg.job(SourceCrawlJobSchema, { sourceId: event.payload.sourceId }, this.deps);

    await this.deps.JobDispatcher.enqueue(job);
  }
}
