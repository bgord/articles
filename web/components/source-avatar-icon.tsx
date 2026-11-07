import * as bg from "@bgord/ui";
import type { SourceAvatarSize } from "./source-avatar";
import { SourceIcon } from "./source-icon";

const sizes = {
  md: { chip: 2, icon: 14 },
  lg: { chip: 3, icon: 20 },
} as const;

export function SourceAvatarIcon(props: { src: string; size: SourceAvatarSize }) {
  const size = sizes[props.size];

  return (
    <span
      data-br="pill"
      data-cross="center"
      data-main="center"
      data-source-avatar-icon
      data-stack="x"
      {...bg.Rhythm().times(size.chip).style.square}
    >
      <SourceIcon size={size.icon} src={props.src} />
    </span>
  );
}
