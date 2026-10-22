import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceCrawlScheduler", async () => {
  const di = await bootstrap();
  const policy = new Sources.Policies.SourceCrawlScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    ListActiveSourceIdsQuery: di.Adapters.Sources.ListActiveSourceIdsQuery,
  });

  test("onHourHasPassedEvent - no sources", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Sources.ListActiveSourceIdsQuery, "execute").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - one failed enqueue does not stop the others", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue")
      .mockRejectedValueOnce(new Error("busy"))
      .mockResolvedValueOnce(mocks.GenericSourceCrawlJob);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using _ = spyOn(di.Adapters.Sources.ListActiveSourceIdsQuery, "execute").mockResolvedValue([
      mocks.sourceId,
      mocks.anotherSourceId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(loggerError).toHaveBeenCalledWith({
      message: "Source crawl job enqueue failed",
      component: "sources",
      operation: "source_crawl_scheduler_on_hour_has_passed_event",
      error: new Error("busy"),
      correlationId: mocks.correlationId,
      metadata: { sourceId: mocks.sourceId },
    });
  });

  test("onHourHasPassedEvent - one job per source", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Sources.ListActiveSourceIdsQuery, "execute").mockResolvedValue([
      mocks.sourceId,
      mocks.anotherSourceId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).toHaveBeenCalledTimes(2);
    expect(enqueue).toHaveBeenNthCalledWith(1, mocks.GenericSourceCrawlJob);
    expect(enqueue).toHaveBeenNthCalledWith(2, {
      ...mocks.GenericSourceCrawlJob,
      payload: { sourceId: mocks.anotherSourceId },
    });
  });
});
