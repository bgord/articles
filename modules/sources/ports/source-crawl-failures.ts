import type * as bg from "@bgord/bun";
import type * as VO from "+sources/value-objects";

export interface SourceCrawlFailuresPort {
  record(sourceId: VO.SourceIdType, error: string, correlationId: bg.CorrelationIdType): Promise<void>;
  clear(sourceId: VO.SourceIdType): Promise<void>;
}
