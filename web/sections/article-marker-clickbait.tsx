import * as bg from "@bgord/ui";
import { FishingHook } from "lucide-react";

export function ArticleMarkerClickbait() {
  const t = bg.useTranslations();

  return (
    <span
      aria-label={t("article.marker.clickbait")}
      data-color="danger-400"
      data-opacity="high"
      data-rail-marker="top"
      role="img"
      title={t("article.marker.clickbait")}
    >
      <FishingHook data-size="xs" />
    </span>
  );
}
