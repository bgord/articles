import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("ArticleResurfaceScheduler", async () => {
  const di = await bootstrap();
  const policy = new Articles.Policies.ArticleResurfaceScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    UserDirectoryOHQ: di.Adapters.Auth.UserDirectoryOHQ,
  });

  test("onHourHasPassedEvent - ArticleResurfaceSchedule", async () => {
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
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventResurface),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - one failed enqueue does not stop the others", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue")
      .mockRejectedValueOnce(new Error("busy"))
      .mockResolvedValueOnce(mocks.GenericArticleResurfaceJob);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventResurface),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(loggerError).toHaveBeenCalledWith({
      message: "Article resurface job enqueue failed",
      component: "articles",
      operation: "article_resurface_scheduler_on_hour_has_passed_event",
      error: new Error("busy"),
      correlationId: mocks.correlationId,
      metadata: { userId: mocks.userId, day: mocks.articleResurfaceDay },
    });
  });

  test("onHourHasPassedEvent - one job per user", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds").mockResolvedValue([
      mocks.userId,
      mocks.anotherUserId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEventResurface),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(enqueue).toHaveBeenNthCalledWith(1, mocks.GenericArticleResurfaceJob);
    expect(enqueue).toHaveBeenNthCalledWith(2, {
      ...mocks.GenericArticleResurfaceJob,
      payload: { userId: mocks.anotherUserId, day: mocks.articleResurfaceDay },
    });
  });
});
