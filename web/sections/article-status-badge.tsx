import * as bg from "@bgord/ui";
import { ArticleStatusEnum } from "../../modules/articles/value-objects/article-status";

const badge = {
  [ArticleStatusEnum.initial]: {},
  [ArticleStatusEnum.unread]: {},
  [ArticleStatusEnum.read]: {
    "data-bc": "neutral-900",
    "data-bg": "neutral-900",
    "data-color": "neutral-400",
  },
  [ArticleStatusEnum.delivered]: { "data-bc": "neutral-700", "data-color": "neutral-500" },
  [ArticleStatusEnum.dismissed]: {
    "data-bc": "neutral-800",
    "data-bs": "dashed",
    "data-color": "neutral-600",
  },
} as const;

export function ArticleStatusBadge(props: { status: ArticleStatusEnum }) {
  const t = bg.useTranslations();

  return (
    <span className="c-badge" data-shrink="0" {...badge[props.status]}>
      {t(`article.status.${props.status}`)}
    </span>
  );
}
