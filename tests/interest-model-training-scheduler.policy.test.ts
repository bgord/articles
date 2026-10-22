import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Assessments from "+assessments";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("InterestModelTrainingScheduler", async () => {
  const di = await bootstrap();
  const policy = new Assessments.Policies.InterestModelTrainingScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    UserDirectoryOHQ: di.Adapters.Auth.UserDirectoryOHQ,
  });

  test("onHourHasPassedEvent - outside schedule", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using listActiveUserIds = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(listActiveUserIds).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - no users", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventSundayThreeAM),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - one failed enqueue does not stop the others", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue")
      .mockRejectedValueOnce(new Error("busy"))
      .mockResolvedValueOnce(mocks.GenericInterestModelTrainJob);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventSundayThreeAM),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(loggerError).toHaveBeenCalledWith({
      message: "Interest model train job enqueue failed",
      component: "assessments",
      operation: "interest_model_training_scheduler_on_hour_has_passed_event",
      error: new Error("busy"),
      correlationId: mocks.correlationId,
      metadata: { userId: mocks.userId },
    });
  });

  test("onHourHasPassedEvent - one job per user", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventSundayThreeAM),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(enqueue).toHaveBeenNthCalledWith(1, mocks.GenericInterestModelTrainJob);
    expect(enqueue).toHaveBeenNthCalledWith(2, {
      ...mocks.GenericInterestModelTrainJob,
      payload: { userId: mocks.anotherUserId },
    });
  });
});
