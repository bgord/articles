import { FishingHook, Gem } from "lucide-react";
import { ArticleMarkerEnum } from "../../app/services/article-markers";

export const ArticleMarkers = {
  [ArticleMarkerEnum.clickbait]: {
    icon: FishingHook,
    color: "danger-400",
    label: "article.marker.clickbait",
    slot: "top",
  },
  [ArticleMarkerEnum.rare_source]: {
    icon: Gem,
    color: "positive-400",
    label: "article.marker.rare_source",
    slot: "bottom",
  },
} as const;
