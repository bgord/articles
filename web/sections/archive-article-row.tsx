import * as bg from "@bgord/ui";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import { ArticleStatusEnum } from "../../modules/articles/value-objects/article-status";
import * as ui from "../components";
import { archiveRoute } from "../router";
import { ArticleFavorite } from "./article-favorite";
import { ArticleMeta } from "./article-meta";
import { ArticleRail } from "./article-rail";
import { ArticleRestore } from "./article-restore";
import { ArticleRowItem } from "./article-row-item";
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

  const { filters } = archiveRoute.useLoaderData();

  const restoreFailure = bg.useToggle({ name: `article-restore-failure-${props.id}` });
  const favoriteFailure = bg.useToggle({ name: `article-favorite-failure-${props.id}` });

  const descriptionMatches =
    filters.search && props.description?.toLowerCase().includes(filters.search.toLowerCase());

  return (
    <ArticleRowItem article={props} data-cross="center" {...ui.Spacing.rowCompact}>
      <ArticleRail assessments={props.assessments}>
        <ArticleTitle {...props} variant={ArticleTitleVariant.compact} />

        {descriptionMatches && (
          <p
            data-color="neutral-500"
            data-fs="sm"
            data-transform="line-clamp"
            title={props.description ?? undefined}
          >
            {props.description}
          </p>
        )}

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

        {favoriteFailure.on && (
          <output aria-live="assertive" data-fs="xs" data-tone="danger">
            {t("article.favorite.error")}
          </output>
        )}
      </ArticleRail>

      {(props.actions.favoriteAdd.available || props.actions.favoriteRemove.available) && (
        <ArticleFavorite {...props} {...favoriteFailure} />
      )}
      {props.actions.restore.available && <ArticleRestore {...props} {...restoreFailure} />}
    </ArticleRowItem>
  );
}
