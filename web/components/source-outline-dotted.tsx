import * as bg from "@bgord/ui";

export function SourceOutlineDotted(props: React.JSX.IntrinsicElements["span"] & { size?: number }) {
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
      <svg
        aria-hidden
        data-left="0"
        data-position="absolute"
        data-top="0"
        style={{ ...bg.Rhythm().times(size).style.square.style, transform: "rotate(-90deg)" }}
        viewBox="0 0 32 32"
      >
        <circle
          cx={16}
          cy={16}
          data-color="neutral-600"
          fill="none"
          r={15}
          stroke="currentColor"
          strokeDasharray="2 3"
          strokeWidth={1.5}
        />
      </svg>

      {children}
    </span>
  );
}
