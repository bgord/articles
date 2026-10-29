import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import { SourceFailingBadge } from "./source-failing-badge";

export const SourceAvatarBadges = {
  [SourceAlarmKindEnum.failing]: <SourceFailingBadge key={SourceAlarmKindEnum.failing} />,
  [SourceAlarmKindEnum.unkept]: null,
} satisfies Record<SourceAlarmKindEnum, React.ReactElement | null>;
