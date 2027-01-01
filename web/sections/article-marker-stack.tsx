import { type ArticleCuesType, ArticleMarkerEnum } from "../../app/services/article-cues";
import { ArticleMarker } from "./article-marker";

// Dense rows have no line for every marker, so they only keep the order of ArticleRowBody
export function ArticleMarkerStack(props: { cues: ArticleCuesType }) {
  return (
    <>
      <ArticleMarker cues={props.cues} marker={ArticleMarkerEnum.rare_source} slot="top" />
      <ArticleMarker cues={props.cues} marker={ArticleMarkerEnum.likely_interesting} slot="center" />
      <ArticleMarker cues={props.cues} marker={ArticleMarkerEnum.clickbait} slot="bottom" />
    </>
  );
}
