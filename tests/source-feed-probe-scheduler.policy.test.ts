import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceFeedProbeScheduler", async () => {
  const di = await bootstrap();
  const policy = new Sources.Policies.SourceFeedProbeScheduler({
    ...di.Tools,
    ...di.Adapters.System,
    JobDispatcher: di.Tools.JobDispatcher,
    SourceFeedProbes: di.Adapters.Sources.SourceFeedProbes,
  });

  test("onArticleAddedEvent - already probed", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using _ = spyOn(di.Adapters.Sources.SourceFeedProbes, "exists").mockResolvedValue(true);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onArticleAddedEvent(mocks.GenericArticleAddedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onArticleAddedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using exists = spyOn(di.Adapters.Sources.SourceFeedProbes, "exists").mockResolvedValue(false);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onArticleAddedEvent(mocks.GenericArticleAddedEvent),
    );

    expect(exists).toHaveBeenCalledWith(mocks.sourceUrlParts.host);
    expect(enqueue).toHaveBeenCalledWith(mocks.GenericSourceFeedProbeJob);
  });

  test("constructor - subscribes to events", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Sources.Policies.SourceFeedProbeScheduler({
      ...di.Tools,
      ...di.Adapters.System,
      JobDispatcher: di.Tools.JobDispatcher,
      SourceFeedProbes: di.Adapters.Sources.SourceFeedProbes,
    });

    expect(on).toHaveBeenCalledWith("ARTICLE_ADDED_EVENT", expect.any(Function));
  });
});
