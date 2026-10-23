import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { InterestBandEnum } from "../../modules/assessments/value-objects/interest-band";
import * as ui from "../components";
import { ArticleDismiss } from "./article-dismiss";
import { ArticleHomepage } from "./article-homepage";
import { ArticleMeta } from "./article-meta";
import { ArticleRead } from "./article-read";
import { ArticleSourceAdd } from "./article-source-add";
import { ArticleTitle } from "./article-title";

const rail = {
  [InterestBandEnum.likely]: { "data-bcl": "positive-400", "data-bsl": "solid" },
  [InterestBandEnum.maybe]: { "data-bcl": "neutral-600", "data-bsl": "solid" },
  [InterestBandEnum.unlikely]: { "data-bcl": "neutral-800", "data-bsl": "solid" },
  [InterestBandEnum.unscored]: { "data-bcl": "neutral-600", "data-bsl": "dashed" },
} as const;

export function ArticleRow(props: ArticleUnreadItem) {
  const t = bg.useTranslations();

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

          <ArticleTitle {...props} />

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

        <ArticleMeta {...props} />

        {sourceAdded.on && (
          <output aria-live="polite" data-fs="xs" data-tone="positive">
            {t("article.source_add.success", { host: props.homepage.host })}
          </output>
        )}

        {sourceAddFailure.on && (
          <output aria-live="assertive" data-fs="xs" data-tone="danger">
            {t("article.source_add.error", { host: props.homepage.host })}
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
