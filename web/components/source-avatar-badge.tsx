import * as bg from "@bgord/ui";

export function SourceAvatarBadge(props: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      data-bg="danger-400"
      data-br="pill"
      data-color="neutral-950"
      data-cross="center"
      data-fs="xs"
      data-fw="semibold"
      data-lh="none"
      data-main="center"
      data-position="absolute"
      data-right="0"
      data-stack="x"
      data-top="0"
      style={{ ...bg.Rhythm().times(1).style.square.style, transform: "translate(25%, -25%)" }}
    >
      {props.children}
    </span>
  );
}
