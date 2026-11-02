import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceFeedProbeJobHandler", async () => {
  const di = await bootstrap();
  const handler = Sources.JobHandlers.SourceFeedProbeJobHandler({
    SourceFeedProbes: di.Adapters.Sources.SourceFeedProbes,
    SourceUrlResolver: new Sources.Services.SourceUrlResolver(di.Adapters.Sources),
  });

  test("already probed", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Sources.SourceFeedProbes, "exists")).mockResolvedValue(true);
    const record = spies.use(spyOn(di.Adapters.Sources.SourceFeedProbes, "record")).mockResolvedValue();

    await handler(mocks.GenericSourceFeedProbeJob);

    expect(record).not.toHaveBeenCalled();
  });

  test("feed", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Sources.SourceFeedProbes, "exists")).mockResolvedValue(false);
    spies
      .use(spyOn(di.Adapters.Sources.FeedLinkDiscoverer, "discover"))
      .mockResolvedValue(mocks.sourcePageDiscoveredLinks);
    spies.use(spyOn(di.Adapters.Sources.FeedReader, "read")).mockImplementation(async (url) => {
      if (url !== mocks.sourceUrl) throw new Error("source.feed.unreadable");
      return { items: [] };
    });
    const record = spies.use(spyOn(di.Adapters.Sources.SourceFeedProbes, "record")).mockResolvedValue();

    await handler(mocks.GenericSourceFeedProbeJob);

    expect(record).toHaveBeenCalledWith(mocks.sourceUrlParts.host, mocks.sourceUrl);
  });

  test("no feed", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Sources.SourceFeedProbes, "exists")).mockResolvedValue(false);
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockRejectedValue(new Error("source.feed.unreadable"));
    const record = spies.use(spyOn(di.Adapters.Sources.SourceFeedProbes, "record")).mockResolvedValue();

    await handler(mocks.GenericSourceFeedProbeJob);

    expect(record).toHaveBeenCalledWith(mocks.sourceUrlParts.host, null);
  });
});
