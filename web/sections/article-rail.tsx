import type { InterestBandEnum } from "../../modules/assessments/value-objects/interest-band";
import * as ui from "../components";

export function ArticleRail(
  props: React.JSX.IntrinsicElements["div"] & {
    band: InterestBandEnum;
    markers: React.ReactNode;
  },
) {
  const { band, markers, children, ...rest } = props;

  return (
    <div
      data-bwl="thin"
      data-grow="1"
      data-minw="0"
      data-pl="3"
      data-position="relative"
      data-stack="y"
      {...rest}
      {...ui.InterestRail[band]}
      {...ui.Gap.inline}
    >
      {markers}

      {children}
    </div>
  );
}
