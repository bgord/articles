import * as bg from "@bgord/ui";
import type { SourceAvatarSize } from "./source-avatar";

const sizes = {
  md: { chip: 2, fs: "xs" },
  lg: { chip: 3, fs: "lg" },
} as const;

export function SourceInitial(props: { initial: string; size: SourceAvatarSize }) {
  const size = sizes[props.size];

  return (
    <span
      data-bg="brand-900"
      data-br="pill"
      data-color="brand-200"
      data-cross="center"
      data-fs={size.fs}
      data-fw="medium"
      data-main="center"
      data-stack="x"
      {...bg.Rhythm().times(size.chip).style.square}
    >
      {props.initial}
    </span>
  );
}
