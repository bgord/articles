import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { SourceFailureView } from "+sources/services/source-failure";
import type { SourceQualityView } from "+sources/services/source-quality";
import type { SourceUrlPartsType } from "+sources/services/source-url-parts";
import type * as VO from "+sources/value-objects";

export type SourceCadenceView = {
  value: VO.SourceCadenceEnum;
  recent: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export type SourceCounts = {
  kept: tools.IntegerNonNegativeType;
  considered: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export type SourceListItem = {
  id: VO.SourceIdType;
  url: SourceUrlPartsType;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
  quality: SourceQualityView;
  cadence: SourceCadenceView;
  failure: SourceFailureView | null;
  lastAddedAt: tools.TimestampValueType | null;
  counts: SourceCounts;
};

export type SourceListResponse = { data: ReadonlyArray<SourceListItem> };

export interface ListSources {
  execute(userId: Auth.VO.UserIdType): Promise<SourceListResponse>;
}
