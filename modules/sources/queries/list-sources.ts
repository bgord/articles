import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type { SourceAlarm } from "+sources/services/source-alarms";
import type { SourceCadenceView } from "+sources/services/source-cadence";
import type { SourceClickbaitView } from "+sources/services/source-clickbait";
import type { SourceQualityView } from "+sources/services/source-quality";
import type { SourceUrlPartsType } from "+sources/services/source-url-parts";
import type * as VO from "+sources/value-objects";

export type SourceListItem = {
  id: VO.SourceIdType;
  url: SourceUrlPartsType;
  title: VO.SourceTitleType | null;
  iconUrl: string | null;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
  quality: SourceQualityView;
  cadence: SourceCadenceView;
  clickbait: SourceClickbaitView;
  alarms: Array<SourceAlarm>;
  lastAddedAt: tools.TimestampValueType | null;
};

export type SourceListResponse = { data: ReadonlyArray<SourceListItem> };

export interface ListSources {
  execute(userId: Auth.VO.UserIdType): Promise<SourceListResponse>;
}
