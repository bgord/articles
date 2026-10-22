import type * as Sources from "+sources";

export class FeedLinkDiscovererNoopAdapter implements Sources.Ports.FeedLinkDiscovererPort {
  async discover(_url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<string>> {
    return [];
  }
}
