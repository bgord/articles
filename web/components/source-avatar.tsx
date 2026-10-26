import * as bg from "@bgord/ui";

export function SourceAvatar(props: React.JSX.IntrinsicElements["span"] & { size?: number }) {
  const { children, size = 2.5, ...rest } = props;

  return (
    <span
      data-cross="center"
      data-main="center"
      data-position="relative"
      data-shrink="0"
      data-stack="x"
      {...rest}
      {...bg.Rhythm().times(size).style.square}
    >
      {children}
    </span>
  );
}
