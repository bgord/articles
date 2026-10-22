import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type * as Auth from "+auth";
import { InterestModelTrainingSchedule } from "../invariants/interest-model-training-schedule";
import { InterestModelTrainJobSchema } from "../jobs/INTEREST_MODEL_TRAIN_JOB";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType;
type AcceptedJob = Assessments.Jobs.InterestModelTrainJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  Logger: bg.LoggerPort;
  UserDirectoryOHQ: Auth.OHQ.UserDirectoryOHQ;
};

export class InterestModelTrainingScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onHourHasPassedEvent(event: bg.System.Events.HourHasPassedEventType) {
    if (!InterestModelTrainingSchedule.passes({ timestamp: event.payload.timestamp })) return;

    const userIds = await this.deps.UserDirectoryOHQ.listActiveUserIds();

    for (const userId of userIds) {
      const job = bg.job(InterestModelTrainJobSchema, { userId }, this.deps);

      try {
        await this.deps.JobDispatcher.enqueue(job);
      } catch (error) {
        this.deps.Logger.error({
          message: "Interest model train job enqueue failed",
          component: "assessments",
          operation: "interest_model_training_scheduler_on_hour_has_passed_event",
          error,
          correlationId: event.correlationId,
          metadata: { userId },
        });
      }
    }
  }
}
