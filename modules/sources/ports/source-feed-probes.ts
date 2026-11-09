import type * as VO from "+sources/value-objects";

export interface SourceFeedProbesPort {
  exists(host: VO.SourceHostType): Promise<boolean>;
  record(host: VO.SourceHostType, feedUrl: VO.SourceUrlValueType | null): Promise<void>;
}
