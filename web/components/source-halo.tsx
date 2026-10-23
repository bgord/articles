import * as bg from "@bgord/ui";

const RADIUS = 15;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type SourceHaloTone = "default" | "alarm" | "new";

const track = {
  default: { "data-color": "neutral-800" },
  alarm: { "data-color": "danger-400" },
  new: { "data-color": "neutral-600", strokeDasharray: "2 3" },
} as const satisfies Record<SourceHaloTone, object>;

export function SourceHalo(props: {
  quality: number | null;
  alarm: boolean;
  initial: string;
  title?: string;
}) {
  const tone: SourceHaloTone = props.alarm ? "alarm" : props.quality === null ? "new" : "default";

  return (
    <span
      data-cross="center"
      data-main="center"
      data-position="relative"
      data-shrink="0"
      data-stack="x"
      title={props.title}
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
          fill="none"
          r={RADIUS}
          stroke="currentColor"
          strokeWidth={1.5}
          {...track[tone]}
        />

        {props.quality ? (
          <circle
            cx={16}
            cy={16}
            data-color="brand-400"
            fill="none"
            r={RADIUS}
            stroke="currentColor"
            strokeDasharray={`${(props.quality / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        ) : null}
      </svg>

      <span
        data-bg="brand-900"
        data-br="pill"
        data-color="brand-200"
        data-cross="center"
        data-fs="xs"
        data-fw="medium"
        data-main="center"
        data-stack="x"
        {...bg.Rhythm().times(2).style.square}
      >
        {props.initial}
      </span>
    </span>
  );
}
