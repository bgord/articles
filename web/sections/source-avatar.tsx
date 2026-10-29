import * as ui from "../components";

const sizes = {
  md: { outline: 2.5, initial: 2, fs: "xs" },
  lg: { outline: 4, initial: 3, fs: "lg" },
} as const;

export function SourceAvatar(props: {
  initial: string;
  size?: keyof typeof sizes;
  ring: React.ReactNode;
  markers: React.ReactNode;
}) {
  const size = sizes[props.size ?? "md"];

  return (
    <ui.SourceAvatar size={size.outline}>
      {props.ring}

      <ui.SourceInitial fs={size.fs} initial={props.initial} size={size.initial} />

      {props.markers}
    </ui.SourceAvatar>
  );
}
