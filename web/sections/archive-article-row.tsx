import * as bg from "@bgord/ui";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import { ArticleStatusEnum } from "../../modules/articles/value-objects/article-status";
import * as ui from "../components";
import { archiveRoute } from "../router";
import { ArticleComments } from "./article-comments";
import { ArticleFavorite } from "./article-favorite";
import { ArticleRail } from "./article-rail";
import { ArticleReadingTime } from "./article-reading-time";
import { ArticleRestore } from "./article-restore";
import { ArticleRowItem } from "./article-row-item";
import { ArticleSource } from "./article-source";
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

  const query = filters.search?.toLowerCase();

  const titleMatches = query && props.title?.toLowerCase().includes(query);
  const descriptionMatches = query && props.description?.toLowerCase().includes(query);
  const urlMatchesOnly =
    query &&
    props.title &&
    !titleMatches &&
    !descriptionMatches &&
    props.url.full.toLowerCase().includes(query);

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

        {urlMatchesOnly && (
          <ui.ExternalLink
            data-color="neutral-600"
            data-fs="xs"
            data-hover-color="neutral-200"
            data-minw="0"
            data-transform="truncate"
            href={props.url.full}
            title={props.url.full}
          >
            {props.url.full}
          </ui.ExternalLink>
        )}

        <div
          data-color="neutral-600"
          data-cross="center"
          data-fs="xs"
          data-md-cross="stretch"
          data-md-gap="1"
          data-md-stack="y"
          data-mt="1"
          data-stack="x"
          {...ui.Gap.block}
        >
          <div data-cross="center" data-shrink="0" data-stack="x" {...ui.Gap.block}>
            <span className="c-badge" data-shrink="0" {...badge[props.status]}>
              {t(`article.status.${props.status}`)}
            </span>

            <ArticleReadingTime {...props} />

            <bg.DateTime
              data-disp="none"
              data-md-disp="flex"
              data-shrink="0"
              data-transform="font-variant-numeric"
              format="ago"
              value={props.createdAt}
            />
          </div>

          <div data-cross="center" data-minw="0" data-stack="x" {...ui.Gap.block}>
            <ArticleSource {...props} />
            <ArticleComments {...props} />
            <bg.DateTime
              data-md-disp="none"
              data-shrink="0"
              data-transform="font-variant-numeric"
              format="ago"
              value={props.createdAt}
            />
          </div>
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

      <div data-md-dir="column-reverse" data-md-stack="y" data-shrink="0" data-stack="x">
        <ArticleFavorite {...props} {...favoriteFailure} />
        <ArticleRestore {...props} {...restoreFailure} />
      </div>
    </ArticleRowItem>
  );
}
