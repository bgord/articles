import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { Clock, Link as LinkIcon, Rss } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { ArticleSourceTypeEnum } from "../../modules/articles/value-objects/article-source-type";
import { InterestBandEnum } from "../../modules/assessments/value-objects/interest-band";
import * as ui from "../components";
import { ArticleDismiss } from "./article-dismiss";
import { ArticleHomepage } from "./article-homepage";
import { ArticleRead } from "./article-read";
import { ArticleSourceAdd } from "./article-source-add";

const rail = {
  [InterestBandEnum.likely]: { "data-bcl": "positive-400", "data-bsl": "solid" },
  [InterestBandEnum.maybe]: { "data-bcl": "neutral-600", "data-bsl": "solid" },
  [InterestBandEnum.unlikely]: { "data-bcl": "neutral-800", "data-bsl": "solid" },
  [InterestBandEnum.unscored]: { "data-bcl": "neutral-600", "data-bsl": "dashed" },
} as const;

export function ArticleRow(props: ArticleUnreadItem) {
  const t = bg.useTranslations();

  const host = new URL(props.url).host;

  const sourceAdded = bg.useToggle({ name: `article-source-added-${props.id}` });
  const sourceAddFailure = bg.useToggle({ name: `article-source-add-failure-${props.id}` });

  return (
    <li
      data-bcb="alpha-subtle"
      data-bsb="solid"
      data-bwb="hairline"
      data-cross="stretch"
      data-stack="x"
      title={t(`article.interest.${props.assessments.band}`)}
      {...ui.Spacing.row}
    >
      <div
        data-bwl="thin"
        data-grow="1"
        data-minw="0"
        data-pl="3"
        data-stack="y"
        {...rail[props.assessments.band]}
        {...ui.Gap.inline}
      >
        <div data-cross="baseline" data-stack="x" {...ui.Gap.cluster}>
          {!props.title && <ArticleHomepage {...props} />}

          <a
            data-color="neutral-200"
            data-fw="medium"
            data-hover-color="neutral-0"
            data-minw="0"
            data-transform="line-clamp"
            href={props.url}
            onClick={() =>
              fetch(`/api/articles/${props.id}/open`, {
                method: "POST",
                credentials: "include",
                keepalive: true,
                body: JSON.stringify({ target: ArticleOpenTargetOptions.article }),
              })
            }
            rel="noopener noreferrer"
            target="_blank"
          >
            {props.title ?? props.url}
          </a>

          {!props.title && sourceAdded.off && (
            <ArticleSourceAdd {...props} {...sourceAddFailure} onAdded={sourceAdded.enable} />
          )}
        </div>

        {props.description && (
          <p data-color="neutral-500" data-fs="sm" data-transform="line-clamp">
            {props.description}
          </p>
        )}

        {props.title && (
          <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
            <ArticleHomepage {...props} />

            <a
              data-color="neutral-600"
              data-fs="xs"
              data-hover-color="neutral-200"
              data-minw="0"
              data-transform="truncate"
              href={props.url}
              rel="noopener noreferrer"
              target="_blank"
              title={props.url}
            >
              {props.url}
            </a>

            {sourceAdded.off && (
              <ArticleSourceAdd {...props} {...sourceAddFailure} onAdded={sourceAdded.enable} />
            )}
          </div>
        )}

        <div
          data-color="neutral-600"
          data-cross="center"
          data-fs="xs"
          data-mt="1"
          data-stack="x"
          data-wrap="wrap"
          {...ui.Gap.block}
        >
          <span
            data-color="neutral-400"
            data-cross="center"
            data-stack="x"
            data-transform="font-variant-numeric"
            {...ui.Gap.inline}
          >
            <Clock data-size="xs" />
            {props.readingTime === null
              ? t("article.reading_time.unknown")
              : t("article.reading_time", { minutes: props.readingTime })}
          </span>

          <bg.DateTime data-transform="font-variant-numeric" format="ago" value={props.createdAt} />

          {props.source.type === ArticleSourceTypeEnum.rss && (
            <Link
              data-color="neutral-500"
              data-cross="center"
              data-hover-color="neutral-100"
              data-stack="x"
              params={{ sourceId: props.source.sourceId }}
              to="/sources/$sourceId"
              {...ui.Gap.inline}
            >
              <Rss data-size="xs" />
              {new URL(props.source.url).host}
            </Link>
          )}

          {props.source.type === ArticleSourceTypeEnum.web && (
            <span data-cross="center" data-stack="x" {...ui.Gap.inline}>
              <LinkIcon data-size="xs" />
              {t("article.source.web")}
            </span>
          )}
        </div>

        {sourceAdded.on && (
          <output aria-live="polite" data-fs="xs" data-tone="positive">
            {t("article.source_add.success", { host })}
          </output>
        )}

        {sourceAddFailure.on && (
          <output aria-live="assertive" data-fs="xs" data-tone="danger">
            {t("article.source_add.error", { host })}
          </output>
        )}
      </div>

      <div data-md-stack="y" data-self="start" data-shrink="0" data-stack="x">
        <ArticleRead {...props} />
        <ArticleDismiss {...props} />
      </div>
    </li>
  );
}
