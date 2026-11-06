import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceIconResolver", async () => {
  const di = await bootstrap();
  const resolver = new Sources.Services.SourceIconResolver(di.Adapters.Sources);

  test("happy path", async () => {
    using _ = spyOn(di.Adapters.Sources.SourceIconReader, "read").mockResolvedValue(mocks.sourceIconFile);

    const result = await resolver.resolve(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconFile);
  });

  test("happy path - discovers on the origin of the source url", async () => {
    using spies = new DisposableStack();
    const discover = spies.use(spyOn(di.Adapters.Sources.SourceIconLinkDiscoverer, "discover"));
    spies.use(spyOn(di.Adapters.Sources.SourceIconReader, "read")).mockResolvedValue(mocks.sourceIconFile);

    await resolver.resolve(mocks.sourcePageUrl);

    expect(discover).toHaveBeenCalledWith(mocks.sourceIconSiteUrl);
  });

  test("happy path - stops at the first valid candidate", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.SourceIconLinkDiscoverer, "discover"))
      .mockResolvedValue(mocks.sourceIconLinksIcon);
    const read = spies
      .use(spyOn(di.Adapters.Sources.SourceIconReader, "read"))
      .mockResolvedValue(mocks.sourceIconFile);

    await resolver.resolve(mocks.sourcePageUrl);

    expect(read).toHaveBeenCalledTimes(1);
    expect(read).toHaveBeenCalledWith(mocks.sourceIconUrl);
  });

  test("happy path - next candidate after a miss", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.SourceIconLinkDiscoverer, "discover"))
      .mockResolvedValue(mocks.sourceIconLinksIcon);
    spies
      .use(spyOn(di.Adapters.Sources.SourceIconReader, "read"))
      .mockImplementation(async (url) => (url === mocks.sourceIconFaviconUrl ? mocks.sourceIconFile : null));

    const result = await resolver.resolve(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconFile);
  });

  test("happy path - next candidate after a rejected file", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.SourceIconLinkDiscoverer, "discover"))
      .mockResolvedValue(mocks.sourceIconLinksIcon);
    spies
      .use(spyOn(di.Adapters.Sources.SourceIconReader, "read"))
      .mockImplementation(async (url) =>
        url === mocks.sourceIconFaviconUrl ? mocks.sourceIconFile : mocks.sourceIconFileOutsideAllowlist,
      );

    const result = await resolver.resolve(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourceIconFile);
  });

  test("no candidate works", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.SourceIconLinkDiscoverer, "discover"))
      .mockResolvedValue(mocks.sourceIconLinksIcon);
    const read = spies.use(spyOn(di.Adapters.Sources.SourceIconReader, "read")).mockResolvedValue(null);

    const result = await resolver.resolve(mocks.sourcePageUrl);

    expect(result).toEqual(null);
    expect(read).toHaveBeenCalledTimes(2);
  });
});
