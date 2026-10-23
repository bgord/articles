import * as bg from "@bgord/ui";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";

type SourceOutlineRender = (
  source: SourceListItem,
  children: React.ReactNode,
  t: bg.TranslateType,
) => React.ReactNode;

const filled: SourceOutlineRender = (source, children, t) => (
  <ui.SourceOutlineFilled
    progress={source.quality ?? 0}
    title={t("source.avatar.kept", { quality: source.quality ?? 0 })}
  >
    {children}
  </ui.SourceOutlineFilled>
);

const outlines: ReadonlyArray<{
  applies: (source: SourceListItem) => boolean;
  render: SourceOutlineRender;
}> = [
  {
    applies: (source) => Object.values(source.alarms).some(Boolean),
    render: (source, children, t) => (
      <ui.SourceOutlineDanger title={t("source.avatar.alarm", { quality: source.quality ?? 0 })}>
        {children}
      </ui.SourceOutlineDanger>
    ),
  },
  {
    applies: (source) => source.quality === null,
    render: (_source, children, t) => (
      <ui.SourceOutlineDotted title={t("source.avatar.new")}>{children}</ui.SourceOutlineDotted>
    ),
  },
];

export function SourceAvatar(props: SourceListItem) {
  const t = bg.useTranslations();

  const render = outlines.find((outline) => outline.applies(props))?.render ?? filled;

  return render(props, <ui.SourceInitial initial={props.url.initial} />, t);
}
