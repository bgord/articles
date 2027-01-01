import * as bg from "@bgord/ui";
import { type ArticleCuesType, ArticleMarkerEnum } from "../../app/services/article-cues";
import { FishingHook, Gem } from "../icons";

const markers = {
  [ArticleMarkerEnum.likely_interesting]: {
    icon: <span data-bg="positive-400" data-br="pill" style={{ width: "6px", height: "6px" }} />,
    label: "article.marker.likely_interesting",
  },
  [ArticleMarkerEnum.clickbait]: {
    icon: <FishingHook data-size="xs" />,
    label: "article.marker.clickbait",
  },
  [ArticleMarkerEnum.rare_source]: {
    icon: <Gem data-size="xs" />,
    label: "article.marker.rare_source",
  },
} as const;

// Hangs in the gutter of ArticleRowContent, next to the closest positioned element
export function ArticleMarker(props: {
  cues: ArticleCuesType;
  marker: ArticleMarkerEnum;
  slot: "top" | "title" | "center" | "bottom";
}) {
  const t = bg.useTranslations();

  if (!props.cues.markers.includes(props.marker)) return null;

  const { icon, label } = markers[props.marker];

  return (
    <span
      aria-label={t(label)}
      data-article-marker={props.slot}
      data-color="neutral-500"
      role="img"
      title={t(label)}
    >
      {icon}
    </span>
  );
}
