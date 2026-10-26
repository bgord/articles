import type * as VO from "+sources/value-objects";

export interface SourceFeedProbesPort {
  exists(host: string): Promise<boolean>;
  record(host: string, feedUrl: VO.SourceUrlType | null): Promise<void>;
}
