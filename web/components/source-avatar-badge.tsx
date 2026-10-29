import * as bg from "@bgord/ui";

const slots = {
  "bottom-right": { "data-bottom": "0", "data-right": "0", transform: "translate(25%, 25%)" },
} as const;

export function SourceAvatarBadge(props: { slot: keyof typeof slots; children: React.ReactNode }) {
  const { transform, ...position } = slots[props.slot];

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
      data-stack="x"
      {...position}
      style={{ ...bg.Rhythm().times(1).style.square.style, transform }}
    >
      {props.children}
    </span>
  );
}
