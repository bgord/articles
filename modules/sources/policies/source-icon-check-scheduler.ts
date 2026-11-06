import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Sources from "+sources";
import { SOURCE_ADDED_EVENT } from "../events/SOURCE_ADDED_EVENT";
import { SourceIconCheckJobSchema } from "../jobs/SOURCE_ICON_CHECK_JOB";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType | Sources.Events.SourceAddedEventType;
type AcceptedJob = Sources.Jobs.SourceIconCheckJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListSourceIdsDueIconCheckQuery: Sources.Queries.ListSourceIdsDueIconCheck;
};

export class SourceIconCheckScheduler {
  static readonly REFRESH_AFTER = tools.Duration.Days(7);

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
    const refreshCutoff = this.deps.Clock.now().subtract(SourceIconCheckScheduler.REFRESH_AFTER).ms;
    const sourceIds = await this.deps.ListSourceIdsDueIconCheckQuery.execute(refreshCutoff);

    for (const sourceId of sourceIds) {
      const job = bg.job(SourceIconCheckJobSchema, { sourceId }, this.deps);

      await this.deps.JobDispatcher.enqueue(job);
    }
  }

  async onSourceAddedEvent(event: Sources.Events.SourceAddedEventType) {
    const job = bg.job(SourceIconCheckJobSchema, { sourceId: event.payload.sourceId }, this.deps);

    await this.deps.JobDispatcher.enqueue(job);
  }
}
