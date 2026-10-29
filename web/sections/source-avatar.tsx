import * as bg from "@bgord/ui";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import * as ui from "../components";
import { SourceAvatarBadges } from "./source-avatar-badges";

const sizes = {
  md: { outline: 2.5, initial: 2, fs: "xs" },
  lg: { outline: 4, initial: 3, fs: "lg" },
} as const;

export function SourceAvatar(props: SourceListItem & { size?: keyof typeof sizes }) {
  const t = bg.useTranslations();

  const size = sizes[props.size ?? "md"];
  const unkept = props.alarms.some((alarm) => alarm.kind === SourceAlarmKindEnum.unkept);

  const label =
    props.quality.value === null
      ? t("source.avatar.new")
      : unkept
        ? t("source.avatar.alarm", { quality: props.quality.value })
        : t("source.avatar.kept", { quality: props.quality.value });

  return (
    <ui.SourceAvatar aria-label={label} role="img" size={size.outline} title={label}>
      {props.quality.value === null && <ui.SourceRingDotted />}
      {props.quality.value !== null && unkept && <ui.SourceRingDanger />}
      {props.quality.value !== null && !unkept && <ui.SourceRingFilled progress={props.quality.value} />}

      <ui.SourceInitial fs={size.fs} initial={props.url.initial} size={size.initial} />

      {props.alarms.map((alarm) => SourceAvatarBadges[alarm.kind])}
    </ui.SourceAvatar>
  );
}
