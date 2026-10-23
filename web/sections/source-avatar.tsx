import * as bg from "@bgord/ui";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";

type SourceOutlineRender = (
  source: SourceListItem,
  children: React.ReactNode,
  t: bg.TranslateType,
  size: number,
) => React.ReactNode;

const filled: SourceOutlineRender = (source, children, t, size) => (
  <ui.SourceOutlineFilled
    progress={source.quality ?? 0}
    size={size}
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
    render: (source, children, t, size) => (
      <ui.SourceOutlineDanger size={size} title={t("source.avatar.alarm", { quality: source.quality ?? 0 })}>
        {children}
      </ui.SourceOutlineDanger>
    ),
  },
  {
    applies: (source) => source.quality === null,
    render: (_source, children, t, size) => (
      <ui.SourceOutlineDotted size={size} title={t("source.avatar.new")}>
        {children}
      </ui.SourceOutlineDotted>
    ),
  },
];

const sizes = {
  md: { outline: 2.5, initial: 2, fs: "xs" },
  lg: { outline: 4, initial: 3, fs: "lg" },
} as const;

export function SourceAvatar(props: SourceListItem & { size?: keyof typeof sizes }) {
  const t = bg.useTranslations();

  const render = outlines.find((outline) => outline.applies(props))?.render ?? filled;

  const size = sizes[props.size ?? "md"];

  return render(
    props,
    <ui.SourceInitial fs={size.fs} initial={props.url.initial} size={size.initial} />,
    t,
    size.outline,
  );
}
