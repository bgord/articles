import type * as VO from "+sources/value-objects";

export interface FeedLinkDiscovererPort {
  discover(url: VO.SourceUrlValueType): Promise<ReadonlyArray<string>>;
}
