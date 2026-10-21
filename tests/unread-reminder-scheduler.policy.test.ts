import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("UnreadReminderScheduler", async () => {
  const di = await bootstrap();
  const policy = new Notifications.Policies.UnreadReminderScheduler({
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
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventSevenAM),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - one failed enqueue does not stop the others", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue")
      .mockRejectedValueOnce(new Error("busy"))
      .mockResolvedValueOnce(mocks.GenericUnreadReminderComposeJob);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventSevenAM),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(loggerError).toHaveBeenCalledWith({
      message: "Unread reminder compose job enqueue failed",
      component: "notifications",
      operation: "unread_reminder_scheduler_on_hour_has_passed_event",
      error: new Error("busy"),
      correlationId: mocks.correlationId,
      metadata: { userId: mocks.userId, dayIsoId: mocks.unreadReminderDayIsoId },
    });
  });

  test("onHourHasPassedEvent - one job per user", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventSevenAM),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(enqueue).toHaveBeenNthCalledWith(1, mocks.GenericUnreadReminderComposeJob);
    expect(enqueue).toHaveBeenNthCalledWith(2, {
      ...mocks.GenericUnreadReminderComposeJob,
      payload: { userId: mocks.anotherUserId, dayIsoId: mocks.unreadReminderDayIsoId },
    });
  });
});
