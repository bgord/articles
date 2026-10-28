import type * as VO from "+sources/value-objects";

export interface SourceCrawlRejectionsPort {
  get(sourceId: VO.SourceIdType, url: string): Promise<string | null>;
  add(sourceId: VO.SourceIdType, url: string, reason: string): Promise<void>;
}
