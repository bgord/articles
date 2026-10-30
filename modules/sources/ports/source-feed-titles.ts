import type * as VO from "+sources/value-objects";

export interface SourceFeedTitlesPort {
  record(sourceId: VO.SourceIdType, title: VO.SourceTitleType): Promise<void>;
}
