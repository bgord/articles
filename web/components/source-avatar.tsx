import * as bg from "@bgord/ui";

export type SourceAvatarSize = "md" | "lg";

const sizes = { md: 2.5, lg: 4 } as const;

export function SourceAvatar(props: React.JSX.IntrinsicElements["span"] & { size: SourceAvatarSize }) {
  const { children, size, ...rest } = props;

  return (
    <span
      data-cross="center"
      data-main="center"
      data-position="relative"
      data-shrink="0"
      data-stack="x"
      {...rest}
      {...bg.Rhythm().times(sizes[size]).style.square}
    >
      {children}
    </span>
  );
}
