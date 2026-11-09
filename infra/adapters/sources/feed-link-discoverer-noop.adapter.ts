import type * as Sources from "+sources";

export class FeedLinkDiscovererNoopAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  async discover(_url: Sources.VO.SourceUrlValueType): Promise<ReadonlyArray<string>> {
    return [];
  }
}
