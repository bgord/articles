import type * as Sources from "+sources";

type Dependencies = { inner: ReadonlyArray<Sources.Ports.FeedLinkDiscovererPort> };

export class FeedLinkDiscovererCompositeAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  constructor(private readonly deps: Dependencies) {}

  async discover(url: Sources.VO.SourceUrlValueType): Promise<ReadonlyArray<string>> {
    const links = await Promise.all(this.deps.inner.map((discoverer) => discoverer.discover(url)));

    return links.flat();
  }
}
