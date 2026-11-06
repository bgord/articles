import type * as VO from "+sources/value-objects";

export interface SourceIconLinkDiscovererPort {
  discover(url: VO.SourceUrlType): Promise<ReadonlyArray<string>>;
}
