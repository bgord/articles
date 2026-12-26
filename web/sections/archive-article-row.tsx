import * as bg from "@bgord/ui";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import { ArticleArchiveSearchRevealEnum } from "../../modules/articles/value-objects/article-archive-search-reveal";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import * as ui from "../components";
import { ArticleComments } from "./article-comments";
import { ArticleFavorite } from "./article-favorite";
import { ArticleMarkers } from "./article-markers";
import { ArticleOpenLink } from "./article-open-link";
import { ArticleRail } from "./article-rail";
import { ArticleReadingTime } from "./article-reading-time";
import { ArticleRestore } from "./article-restore";
import { ArticleRowItem } from "./article-row-item";
import { ArticleSource } from "./article-source";
import { ArticleStatusBadge } from "./article-status-badge";
import { ArticleTitle, ArticleTitleVariant } from "./article-title";

export function ArchiveArticleRow(props: ArticleArchiveEntry) {
  const t = bg.useTranslations();

  const restoreFailure = bg.useToggle({ name: `article-restore-failure-${props.id}` });
  const favoriteFailure = bg.useToggle({ name: `article-favorite-failure-${props.id}` });

  return (
    <ArticleRowItem article={props} data-cross="center" {...ui.Spacing.rowCompact}>
      <ArticleRail
        band={props.cues.band}
        markers={props.cues.markers.map((marker) => ArticleMarkers[marker])}
      >
        <ArticleTitle {...props} variant={ArticleTitleVariant.compact} />

        {props.searchReveal === ArticleArchiveSearchRevealEnum.description && (
          <p
            data-color="neutral-500"
            data-fs="sm"
            data-transform="line-clamp"
            title={props.description ?? undefined}
          >
            {props.description}
          </p>
        )}

        {props.searchReveal === ArticleArchiveSearchRevealEnum.url && (
          <ArticleOpenLink
            articleId={props.id}
            data-color="neutral-600"
            data-fs="xs"
            data-hover-color="neutral-200"
            data-minw="0"
            data-transform="truncate"
            href={props.open.article}
            open={ArticleOpenTargetOptions.article}
            title={props.url.full}
          >
            {props.url.full}
          </ArticleOpenLink>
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
            <ArticleStatusBadge {...props} />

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
