import type { ArticleAssessmentsType } from "../../modules/assessments/services/article-assessments";
import * as ui from "../components";
import { ArticleClickbait } from "./article-clickbait";

export function ArticleRail(props: React.JSX.IntrinsicElements["div"] & { assessments: ArticleAssessmentsType }) {
  const { assessments, children, ...rest } = props;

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
      <ArticleClickbait assessments={assessments} />

      {children}
    </div>
  );
}
