export function SourceRingDotted() {
  return (
    <svg
      aria-hidden
      data-left="0"
      data-position="absolute"
      data-top="0"
      style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}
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
  );
}
