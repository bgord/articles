import * as bg from "@bgord/ui";

export function SourceAvatarBadge(props: { slot: "bottom-right"; children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      data-avatar-badge={props.slot}
      data-bg="danger-400"
      data-br="pill"
      data-color="neutral-950"
      data-cross="center"
      data-fs="xs"
      data-fw="semibold"
      data-lh="none"
      data-main="center"
      data-stack="x"
      {...bg.Rhythm().times(1).style.square}
    >
      {props.children}
    </span>
  );
}
