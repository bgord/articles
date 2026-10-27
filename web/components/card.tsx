import type { LucideIcon } from "lucide-react";
import { Gap } from "./gap";
import { Spacing } from "./spacing";

const tones = { neutral: "neutral-400", danger: "danger-400" } as const;

export function Card(props: React.JSX.IntrinsicElements["section"]) {
  return <section className="c-card" data-variant="flat" {...Spacing.surface} {...Gap.related} {...props} />;
}

export function CardHeader(props: {
  icon: LucideIcon;
  tone?: keyof typeof tones;
  end?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div data-stack="x" {...Gap.cluster}>
      <props.icon data-color={tones[props.tone ?? "neutral"]} data-size="sm" />
      <h2 data-grow="1">{props.children}</h2>
      {props.end}
    </div>
  );
}

export function CardHint(props: React.JSX.IntrinsicElements["div"]) {
  return <div data-color="neutral-500" {...props} />;
}
