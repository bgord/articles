import type { ArticleMarkerEnum } from "../../app/services/article-markers";
import type { ArticleAssessmentsType } from "../../modules/assessments/services/article-assessments";
import * as ui from "../components";
import { ArticleMarker } from "./article-marker";

export function ArticleRail(
  props: React.JSX.IntrinsicElements["div"] & {
    assessments: ArticleAssessmentsType;
    markers: Array<ArticleMarkerEnum>;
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
      {markers.map((marker) => (
        <ArticleMarker key={marker} marker={marker} />
      ))}

      {children}
    </div>
  );
}
