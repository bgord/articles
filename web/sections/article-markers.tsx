import { ArticleMarkerEnum } from "../../app/services/article-markers";
import { ArticleClickbaitMarker } from "./article-clickbait-marker";
import { ArticleRareSourceMarker } from "./article-rare-source-marker";

export const ArticleMarkers = {
  [ArticleMarkerEnum.clickbait]: <ArticleClickbaitMarker key={ArticleMarkerEnum.clickbait} />,
  [ArticleMarkerEnum.rare_source]: <ArticleRareSourceMarker key={ArticleMarkerEnum.rare_source} />,
} satisfies Record<ArticleMarkerEnum, React.ReactElement>;
