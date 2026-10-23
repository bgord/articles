import * as bg from "@bgord/ui";

export function SourceInitial(props: { initial: string; size?: number; fs?: "xs" | "lg" }) {
  return (
    <span
      data-bg="brand-900"
      data-br="pill"
      data-color="brand-200"
      data-cross="center"
      data-fs={props.fs ?? "xs"}
      data-fw="medium"
      data-main="center"
      data-stack="x"
      {...bg.Rhythm().times(props.size ?? 2).style.square}
    >
      {props.initial}
    </span>
  );
}
