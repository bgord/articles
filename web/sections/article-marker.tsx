import * as bg from "@bgord/ui";
import type { ArticleMarkerEnum } from "../../app/services/article-markers";
import * as ui from "../components";

export function ArticleMarker(props: { marker: ArticleMarkerEnum }) {
  const t = bg.useTranslations();
  const { icon: Icon, color, label, slot } = ui.ArticleMarkers[props.marker];

  return (
    <span
      aria-label={t(label)}
      data-color={color}
      data-opacity="high"
      data-rail-marker={slot}
      role="img"
      title={t(label)}
    >
      <Icon data-size="xs" />
    </span>
  );
}
