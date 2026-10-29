import * as bg from "@bgord/ui";
import { Gem } from "lucide-react";

export function ArticleMarkerRareSource() {
  const t = bg.useTranslations();

  return (
    <span
      aria-label={t("article.marker.rare_source")}
      data-color="brand-400"
      data-opacity="high"
      data-rail-marker="bottom"
      role="img"
      title={t("article.marker.rare_source")}
    >
      <Gem data-size="xs" />
    </span>
  );
}
