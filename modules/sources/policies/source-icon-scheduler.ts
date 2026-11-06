import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import { SOURCE_ADDED_EVENT } from "../events/SOURCE_ADDED_EVENT";
import { SourceIconJobSchema } from "../jobs/SOURCE_ICON_JOB";
import * as VO from "../value-objects";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType | Sources.Events.SourceAddedEventType;
type AcceptedJob = Sources.Jobs.SourceIconJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  ListSourceIdsDueIconCheckQuery: Sources.Queries.ListSourceIdsDueIconCheck;
};

export class SourceIconScheduler {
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
    const checkedBefore = this.deps.Clock.now().subtract(VO.SourceIcon.RefreshAfter).ms;
    const sourceIds = await this.deps.ListSourceIdsDueIconCheckQuery.execute(checkedBefore);

    for (const sourceId of sourceIds) {
      const job = bg.job(SourceIconJobSchema, { sourceId }, this.deps);

      await this.deps.JobDispatcher.enqueue(job);
    }
  }

  async onSourceAddedEvent(event: Sources.Events.SourceAddedEventType) {
    const job = bg.job(SourceIconJobSchema, { sourceId: event.payload.sourceId }, this.deps);

    await this.deps.JobDispatcher.enqueue(job);
  }
}
