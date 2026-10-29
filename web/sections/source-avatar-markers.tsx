import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import { SourceMarkerFailing } from "./source-marker-failing";
import { SourceMarkerUnkept } from "./source-marker-unkept";

export const SourceAvatarMarkers = {
  [SourceAlarmKindEnum.failing]: <SourceMarkerFailing key={SourceAlarmKindEnum.failing} />,
  [SourceAlarmKindEnum.unkept]: <SourceMarkerUnkept key={SourceAlarmKindEnum.unkept} />,
} satisfies Record<SourceAlarmKindEnum, React.ReactElement>;
