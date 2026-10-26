export function SourceRingDanger() {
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
        data-color="danger-400"
        fill="none"
        r={15}
        stroke="currentColor"
        strokeWidth={1.5}
      />
    </svg>
  );
}
