import { TriangleAlert } from "lucide-react";
import { Gap } from "./gap";
import { Spacing } from "./spacing";

export function AlarmCard(props: React.JSX.IntrinsicElements["div"]) {
  const { children, ...rest } = props;

  return (
    <div
      className="c-card"
      data-color="danger-400"
      data-cross="center"
      data-fs="sm"
      data-stack="x"
      data-variant="flat"
      style={{
        backgroundColor: "color-mix(in oklab, var(--color-danger-400) 8%, transparent)",
        borderColor: "color-mix(in oklab, var(--color-danger-400) 40%, transparent)",
      }}
      {...Spacing.surfaceCompact}
      {...Gap.cluster}
      {...rest}
    >
      <TriangleAlert data-shrink="0" data-size="sm" />

      {children}
    </div>
  );
}
