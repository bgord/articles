import * as bg from "@bgord/ui";

const CIRCUMFERENCE = 2 * Math.PI * 15;

export function SourceOutlineFilled(props: React.JSX.IntrinsicElements["span"] & { progress: number }) {
  const { children, progress, ...rest } = props;

  return (
    <span
      data-cross="center"
      data-main="center"
      data-position="relative"
      data-shrink="0"
      data-stack="x"
      {...rest}
      {...bg.Rhythm().times(2.5).style.square}
    >
      <svg
        aria-hidden
        data-left="0"
        data-position="absolute"
        data-top="0"
        style={{ ...bg.Rhythm().times(2.5).style.square.style, transform: "rotate(-90deg)" }}
        viewBox="0 0 32 32"
      >
        <circle
          cx={16}
          cy={16}
          data-color="neutral-800"
          fill="none"
          r={15}
          stroke="currentColor"
          strokeWidth={1.5}
        />

        {progress > 0 && (
          <circle
            cx={16}
            cy={16}
            data-color="brand-400"
            fill="none"
            r={15}
            stroke="currentColor"
            strokeDasharray={`${(progress / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        )}
      </svg>

      {children}
    </span>
  );
}
