export function SourceIcon(props: { src: string; size: 12 | 14 | 20 }) {
  return (
    <img
      alt=""
      data-br="xs"
      data-object-fit="contain"
      data-shrink="0"
      data-source-icon
      height={props.size}
      loading="lazy"
      src={props.src}
      width={props.size}
    />
  );
}
