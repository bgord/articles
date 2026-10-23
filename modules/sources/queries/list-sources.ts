import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { SourceUrlPartsType } from "+sources/services/source-url-parts";
import type * as VO from "+sources/value-objects";

export type SourceQualityView = {
  value: tools.IntegerNonNegativeType | null;
  verdict: VO.SourceQualityVerdictEnum;
};

export type SourceAlarms = { quality: boolean };

export type SourceListItem = {
  id: VO.SourceIdType;
  url: SourceUrlPartsType;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
  quality: SourceQualityView;
  recent: tools.IntegerNonNegativeType;
  cadence: VO.SourceCadenceEnum;
  alarms: SourceAlarms;
  lastAddedAt: tools.TimestampValueType | null;
};

export type SourceListResponse = { data: ReadonlyArray<SourceListItem> };

export interface ListSources {
  execute(userId: Auth.VO.UserIdType): Promise<SourceListResponse>;
}
