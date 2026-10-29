import { ArticleMarkerEnum } from "../../app/services/article-cues";
import { ArticleMarkerClickbait } from "./article-marker-clickbait";
import { ArticleMarkerRareSource } from "./article-marker-rare-source";

export const ArticleMarkers = {
  [ArticleMarkerEnum.clickbait]: <ArticleMarkerClickbait key={ArticleMarkerEnum.clickbait} />,
  [ArticleMarkerEnum.rare_source]: <ArticleMarkerRareSource key={ArticleMarkerEnum.rare_source} />,
} satisfies Record<ArticleMarkerEnum, React.ReactElement>;
