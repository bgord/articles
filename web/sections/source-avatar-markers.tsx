import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import { SourceMarkerClickbaitHeavy } from "./source-marker-clickbait-heavy";
import { SourceMarkerFailing } from "./source-marker-failing";
import { SourceMarkerUnkept } from "./source-marker-unkept";

export const SourceAvatarMarkers = {
  [SourceAlarmKindEnum.failing]: <SourceMarkerFailing key={SourceAlarmKindEnum.failing} />,
  [SourceAlarmKindEnum.unkept]: <SourceMarkerUnkept key={SourceAlarmKindEnum.unkept} />,
  [SourceAlarmKindEnum.clickbait_heavy]: (
    <SourceMarkerClickbaitHeavy key={SourceAlarmKindEnum.clickbait_heavy} />
  ),
} satisfies Record<SourceAlarmKindEnum, React.ReactElement>;
