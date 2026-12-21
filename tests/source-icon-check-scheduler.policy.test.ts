import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceIconCheckScheduler", async () => {
  const di = await bootstrap();
  const policy = new Sources.Policies.SourceIconCheckScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    ListSourceIdsDueIconCheckQuery: di.Adapters.Sources.ListSourceIdsDueIconCheckQuery,
  });

  test("onHourHasPassedEvent - no sources due", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Sources.ListSourceIdsDueIconCheckQuery, "execute").mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - one job per source due", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Sources.ListSourceIdsDueIconCheckQuery, "execute").mockResolvedValue([
      mocks.sourceId,
    ]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(enqueue).toHaveBeenCalledTimes(1);
    expect(enqueue).toHaveBeenCalledWith(mocks.GenericSourceIconCheckJob);
  });

  test("onHourHasPassedEvent - checks sources last checked over 7 days ago", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.Clock, "now")).mockReturnValue(mocks.T0);
    const execute = spies
      .use(spyOn(di.Adapters.Sources.ListSourceIdsDueIconCheckQuery, "execute"))
      .mockResolvedValue([]);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent),
    );

    expect(execute).toHaveBeenCalledWith(mocks.T0.subtract(tools.Duration.Days(7)).ms);
  });

  test("onSourceAddedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onSourceAddedEvent(mocks.GenericSourceAddedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.GenericSourceIconCheckJob);
  });

  test("constructor - subscribes to events", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Sources.Policies.SourceIconCheckScheduler({
      ...di.Tools,
      ...di.Adapters.System,
      JobDispatcher: di.Tools.JobDispatcher,
      ListSourceIdsDueIconCheckQuery: di.Adapters.Sources.ListSourceIdsDueIconCheckQuery,
    });

    expect(on).toHaveBeenCalledWith("HOUR_HAS_PASSED_EVENT", expect.any(Function));
    expect(on).toHaveBeenCalledWith("SOURCE_ADDED_EVENT", expect.any(Function));
  });
});
