import { useId } from "react";

export function LogoMark(props: React.JSX.IntrinsicElements["svg"]) {
  const id = useId();

  return (
    <svg aria-hidden data-shrink="0" height="1em" viewBox="6 14 52 36" width="1.44em" {...props}>
      <defs>
        <linearGradient id={`${id}-top`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#c0abfe" />
          <stop offset="1" stopColor="#a37aff" />
        </linearGradient>
        <linearGradient id={`${id}-bottom`} x1="1" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#82326c" />
          <stop offset="1" stopColor="#b9579c" />
        </linearGradient>
      </defs>
      <path d="M6 32a18 18 0 0 1 36 0Z" fill={`url(#${id}-top)`} />
      <path d="M22 32a18 18 0 0 0 36 0Z" fill={`url(#${id}-bottom)`} />
    </svg>
  );
}
