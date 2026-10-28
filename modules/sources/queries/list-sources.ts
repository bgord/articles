import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { SourceCadenceView } from "+sources/services/source-cadence";
import type { SourceCrawlFailureView } from "+sources/services/source-crawl-failure";
import type { SourceCounts, SourceQualityView } from "+sources/services/source-quality";
import type { SourceUrlPartsType } from "+sources/services/source-url-parts";
import type * as VO from "+sources/value-objects";

export type SourceListItem = {
  id: VO.SourceIdType;
  url: SourceUrlPartsType;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
  quality: SourceQualityView;
  cadence: SourceCadenceView;
  failure: SourceCrawlFailureView | null;
  lastAddedAt: tools.TimestampValueType | null;
  counts: SourceCounts;
};

export type SourceListResponse = { data: ReadonlyArray<SourceListItem> };

export interface ListSources {
  execute(userId: Auth.VO.UserIdType): Promise<SourceListResponse>;
}
