import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceIconCheckJobHandler", async () => {
  const di = await bootstrap();
  const handler = Sources.JobHandlers.SourceIconCheckJobHandler({
    GetActiveSourceQuery: di.Adapters.Sources.GetActiveSourceQuery,
    SourceIconResolver: new Sources.Services.SourceIconResolver(di.Adapters.Sources),
    SourceIcons: di.Adapters.Sources.SourceIcons,
  });

  test("source not active", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute")).mockResolvedValue(null);
    const read = spies.use(spyOn(di.Adapters.Sources.SourceIconReader, "read"));
    const found = spies.use(spyOn(di.Adapters.Sources.SourceIcons, "found")).mockResolvedValue();
    const missed = spies.use(spyOn(di.Adapters.Sources.SourceIcons, "missed")).mockResolvedValue();

    await handler(mocks.GenericSourceIconCheckJob);

    expect(read).not.toHaveBeenCalled();
    expect(found).not.toHaveBeenCalled();
    expect(missed).not.toHaveBeenCalled();
  });

  test("found", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(spyOn(di.Adapters.Sources.SourceIconReader, "read")).mockResolvedValue(mocks.sourceIconFile);
    const found = spies.use(spyOn(di.Adapters.Sources.SourceIcons, "found")).mockResolvedValue();
    const missed = spies.use(spyOn(di.Adapters.Sources.SourceIcons, "missed")).mockResolvedValue();

    await handler(mocks.GenericSourceIconCheckJob);

    expect(found).toHaveBeenCalledWith(mocks.sourceId, mocks.sourceIconFile);
    expect(missed).not.toHaveBeenCalled();
  });

  test("missed", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetActiveSourceQuery, "execute"))
      .mockResolvedValue(mocks.activeSource);
    spies.use(spyOn(di.Adapters.Sources.SourceIconReader, "read")).mockResolvedValue(null);
    const found = spies.use(spyOn(di.Adapters.Sources.SourceIcons, "found")).mockResolvedValue();
    const missed = spies.use(spyOn(di.Adapters.Sources.SourceIcons, "missed")).mockResolvedValue();

    await handler(mocks.GenericSourceIconCheckJob);

    expect(missed).toHaveBeenCalledWith(mocks.sourceId);
    expect(found).not.toHaveBeenCalled();
  });
});
