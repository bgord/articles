export function HeadingCount(props: { count: number }) {
  return (
    <span
      data-color="neutral-500"
      data-fs="base"
      data-fw="medium"
      data-lh="none"
      data-ml="2"
      data-transform="font-variant-numeric"
    >
      {props.count}
    </span>
  );
}
