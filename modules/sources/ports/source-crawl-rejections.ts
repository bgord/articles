import type * as VO from "+sources/value-objects";

export interface SourceCrawlRejectionsPort {
  has(sourceId: VO.SourceIdType, url: string): Promise<boolean>;
  add(sourceId: VO.SourceIdType, url: string): Promise<void>;
}
