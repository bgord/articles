import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { SourceUrlPartsType } from "+sources/services/source-url-parts";
import type * as VO from "+sources/value-objects";

export type SourceCadenceView = {
  value: VO.SourceCadenceEnum;
  recent: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export type SourceAlarms = { quality: boolean; failing: boolean };

export type SourceFailure = { since: tools.TimestampValueType; error: string };

export type SourceListItem = {
  id: VO.SourceIdType;
  url: SourceUrlPartsType;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
  quality: tools.IntegerNonNegativeType | null;
  cadence: SourceCadenceView;
  alarms: SourceAlarms;
  failure: SourceFailure | null;
  lastAddedAt: tools.TimestampValueType | null;
};

export type SourceListResponse = { data: ReadonlyArray<SourceListItem> };

export interface ListSources {
  execute(userId: Auth.VO.UserIdType): Promise<SourceListResponse>;
}
