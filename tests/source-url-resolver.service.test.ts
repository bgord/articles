import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceUrlResolver", async () => {
  const di = await bootstrap();
  const resolver = new Sources.Services.SourceUrlResolver(di.Adapters.Sources);

  test("happy path - input is a feed", async () => {
    using _ = spyOn(di.Adapters.Sources.FeedReader, "read").mockImplementation(async (url) => {
      if (url !== mocks.sourcePageUrl) throw new Error(Sources.Ports.FeedReaderError.Unreadable);
      return { items: [] };
    });

    const result = await resolver.resolve(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourcePageUrl);
  });

  test("happy path - discovered link before common path", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Sources.FeedLinkDiscoverer, "discover").mockResolvedValue(
        mocks.sourcePageDiscoveredLinks,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Sources.FeedReader, "read").mockImplementation(async (url) => {
        if (url !== mocks.sourcePageAtomUrl && url !== mocks.sourcePageRssUrl) {
          throw new Error(Sources.Ports.FeedReaderError.Unreadable);
        }
        return { items: [] };
      }),
    );

    const result = await resolver.resolve(mocks.sourcePageUrl);

    expect(result).toEqual(mocks.sourcePageAtomUrl);
  });

  test("happy path - all candidates read", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Sources.FeedLinkDiscoverer, "discover").mockResolvedValue(
        mocks.sourcePageDiscoveredLinks,
      ),
    );
    const read = spies.use(spyOn(di.Adapters.Sources.FeedReader, "read").mockResolvedValue({ items: [] }));

    await resolver.resolve(mocks.sourcePageUrl);

    expect(read.mock.calls).toEqual(mocks.sourcePageCandidates.map((candidate) => [candidate]));
  });

  test("unresolvable", async () => {
    using _ = spyOn(di.Adapters.Sources.FeedReader, "read").mockRejectedValue(
      new Error(Sources.Ports.FeedReaderError.Unreadable),
    );

    await expect(() => resolver.resolve(mocks.sourcePageUrl)).toThrow("source.url.unresolvable");
  });
});
