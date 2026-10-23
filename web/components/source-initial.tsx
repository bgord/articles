import * as bg from "@bgord/ui";

export function SourceInitial(props: { initial: string }) {
  return (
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
  );
}
