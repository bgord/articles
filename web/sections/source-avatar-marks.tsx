import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import { SourceFailingMark } from "./source-failing-mark";
import { SourceUnkeptMark } from "./source-unkept-mark";

export const SourceAvatarMarks = {
  [SourceAlarmKindEnum.failing]: <SourceFailingMark key={SourceAlarmKindEnum.failing} />,
  [SourceAlarmKindEnum.unkept]: <SourceUnkeptMark key={SourceAlarmKindEnum.unkept} />,
} satisfies Record<SourceAlarmKindEnum, React.ReactElement>;
