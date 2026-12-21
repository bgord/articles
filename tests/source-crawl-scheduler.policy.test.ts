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

  test("onSourceAddedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onSourceAddedEvent(mocks.GenericSourceAddedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.GenericSourceCrawlJob);
  });

  test("constructor - subscribes to events", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Sources.Policies.SourceCrawlScheduler({
      ...di.Tools,
      ...di.Adapters.System,
      JobDispatcher: di.Tools.JobDispatcher,
      ListActiveSourceIdsQuery: di.Adapters.Sources.ListActiveSourceIdsQuery,
    });

    expect(on).toHaveBeenCalledWith("HOUR_HAS_PASSED_EVENT", expect.any(Function));
    expect(on).toHaveBeenCalledWith("SOURCE_ADDED_EVENT", expect.any(Function));
  });
});
