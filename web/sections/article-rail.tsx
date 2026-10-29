import type { ArticleAssessmentsType } from "../../modules/assessments/services/article-assessments";
import * as ui from "../components";

export function ArticleRail(
  props: React.JSX.IntrinsicElements["div"] & {
    assessments: ArticleAssessmentsType;
    markers: React.ReactNode;
  },
) {
  const { assessments, markers, children, ...rest } = props;

  return (
    <div
      data-bwl="thin"
      data-grow="1"
      data-minw="0"
      data-pl="3"
      data-position="relative"
      data-stack="y"
      {...rest}
      {...ui.InterestRail[assessments.band]}
      {...(assessments.clickbait && { "data-bsl": "dashed" })}
      {...ui.Gap.inline}
    >
      {markers}

      {children}
    </div>
  );
}
