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

  if (props.quality === null) {
    return (
      <ui.SourceOutlineDotted size={size.outline} title={t("source.avatar.new")}>
        {initial}
      </ui.SourceOutlineDotted>
    );
  }

  if (props.alarms.quality) {
    return (
      <ui.SourceOutlineDanger
        size={size.outline}
        title={t("source.avatar.alarm", { quality: props.quality })}
      >
        {initial}
      </ui.SourceOutlineDanger>
    );
  }

  return (
    <ui.SourceOutlineFilled
      progress={props.quality}
      size={size.outline}
      title={t("source.avatar.kept", { quality: props.quality })}
    >
      {initial}
    </ui.SourceOutlineFilled>
  );
}
