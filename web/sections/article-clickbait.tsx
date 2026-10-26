import * as bg from "@bgord/ui";
import { FishingHook } from "lucide-react";
import type { ArticleAssessments } from "../../app/http/articles/article-list-unread";

export function ArticleClickbait(props: { assessments: ArticleAssessments }) {
  const t = bg.useTranslations();

  if (!props.assessments.clickbait) return null;

  return (
    <span
      aria-label={t("article.clickbait")}
      data-color="danger-400"
      data-opacity="high"
      data-rail-marker
      role="img"
      title={t("article.clickbait")}
    >
      <FishingHook data-size="xs" />
    </span>
  );
}
