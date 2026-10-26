import * as bg from "@bgord/ui";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";

const sizes = {
  md: { outline: 2.5, initial: 2, fs: "xs" },
  lg: { outline: 4, initial: 3, fs: "lg" },
} as const;

export function SourceAvatar(
  props: SourceListItem & { size?: keyof typeof sizes; children?: React.ReactNode },
) {
  const t = bg.useTranslations();

  const size = sizes[props.size ?? "md"];

  const label =
    props.quality.value === null
      ? t("source.avatar.new")
      : props.quality.alarming
        ? t("source.avatar.alarm", { quality: props.quality.value })
        : t("source.avatar.kept", { quality: props.quality.value });

  return (
    <ui.SourceAvatar aria-label={label} role="img" size={size.outline} title={label}>
      {props.quality.value === null && <ui.SourceRingDotted />}
      {props.quality.value !== null && props.quality.alarming && <ui.SourceRingDanger />}
      {props.quality.value !== null && !props.quality.alarming && (
        <ui.SourceRingFilled progress={props.quality.value} />
      )}

      <ui.SourceInitial fs={size.fs} initial={props.url.initial} size={size.initial} />

      {props.children}
    </ui.SourceAvatar>
  );
}
