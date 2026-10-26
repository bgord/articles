import * as bg from "@bgord/ui";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import { ArticleStatusEnum } from "../../modules/articles/value-objects/article-status";
import * as ui from "../components";
import { ArticleClickbait } from "./article-clickbait";
import { ArticleMeta } from "./article-meta";
import { ArticleRestore } from "./article-restore";
import { ArticleTitle, ArticleTitleVariant } from "./article-title";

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

export function ArchiveArticleRow(props: ArticleArchiveEntry) {
  const t = bg.useTranslations();

  const restoreFailure = bg.useToggle({ name: `article-restore-failure-${props.id}` });

  return (
    <li
      aria-label={props.title ?? props.url.full}
      data-bcb="alpha-subtle"
      data-bsb="solid"
      data-bwb="hairline"
      data-cross="center"
      data-stack="x"
      title={t(
        ui.InterestRailTitle[props.assessments.band],
        ui.InterestRailVariables(props.assessments.interest),
      )}
      {...ui.Spacing.rowCompact}
    >
      <div
        data-bwl="thin"
        data-grow="1"
        data-minw="0"
        data-pl="3"
        data-position="relative"
        data-stack="y"
        {...ui.InterestRail[props.assessments.band]}
        {...(props.assessments.clickbait && { "data-bsl": "dashed" })}
        {...ui.Gap.inline}
      >
        <ArticleClickbait {...props} />

        <ArticleTitle {...props} variant={ArticleTitleVariant.compact} />

        <div data-cross="center" data-stack="x" {...ui.Gap.block}>
          <span className="c-badge" data-mt="1" data-shrink="0" {...badge[props.status]}>
            {t(`article.status.${props.status}`)}
          </span>

          <ArticleMeta {...props} />
        </div>

        {restoreFailure.on && (
          <output aria-live="assertive" data-fs="xs" data-tone="danger">
            {t("article.restore.error")}
          </output>
        )}
      </div>

      {props.actions.restore.available && <ArticleRestore {...props} {...restoreFailure} />}
    </li>
  );
}
