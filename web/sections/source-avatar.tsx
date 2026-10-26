import * as bg from "@bgord/ui";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";

const sizes = {
  md: { outline: 2.5, initial: 2, fs: "xs" },
  lg: { outline: 4, initial: 3, fs: "lg" },
} as const;

export function SourceAvatar(props: SourceListItem & { size?: keyof typeof sizes }) {
  const t = bg.useTranslations();

  const size = sizes[props.size ?? "md"];

  const initial = <ui.SourceInitial fs={size.fs} initial={props.url.initial} size={size.initial} />;

  if (props.quality.value === null) {
    return (
      <ui.SourceOutlineDotted
        aria-label={t("source.avatar.new")}
        role="img"
        size={size.outline}
        title={t("source.avatar.new")}
      >
        {initial}
      </ui.SourceOutlineDotted>
    );
  }

  if (props.quality.alarming) {
    return (
      <ui.SourceOutlineDanger
        aria-label={t("source.avatar.alarm", { quality: props.quality.value })}
        role="img"
        size={size.outline}
        title={t("source.avatar.alarm", { quality: props.quality.value })}
      >
        {initial}
      </ui.SourceOutlineDanger>
    );
  }

  return (
    <ui.SourceOutlineFilled
      aria-label={t("source.avatar.kept", { quality: props.quality.value })}
      progress={props.quality.value}
      role="img"
      size={size.outline}
      title={t("source.avatar.kept", { quality: props.quality.value })}
    >
      {initial}
    </ui.SourceOutlineFilled>
  );
}
