import type * as VO from "+sources/value-objects";

export interface FeedLinkDiscovererPort {
  discover(url: VO.SourceUrlType): Promise<ReadonlyArray<string>>;
}
