import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import type { SourceAddResponse } from "../../app/http/sources/source-add";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import * as ui from "../components";
import { ArticleComments } from "./article-comments";
import { ArticleDescription } from "./article-description";
import { ArticleHomepage } from "./article-homepage";
import { ArticleMarkers } from "./article-markers";
import { ArticleOpenLink } from "./article-open-link";
import { ArticleRail } from "./article-rail";
import { ArticleReadingTime } from "./article-reading-time";
import { ArticleSource } from "./article-source";
import { ArticleSourceAdd } from "./article-source-add";
import { ArticleTitle, ArticleTitleVariant } from "./article-title";

export enum ArticleRowBodyVariant {
  interactive = "interactive",
  selectable = "selectable",
  locked = "locked",
}

const variants = {
  [ArticleRowBodyVariant.interactive]: {},
  [ArticleRowBodyVariant.selectable]: { inert: true, "data-pointer-events": "none" },
  [ArticleRowBodyVariant.locked]: { inert: true, "data-opacity": "low", "data-pointer-events": "none" },
} as const;

export function ArticleRowBody(
  props: ArticleUnreadItem & { variant: ArticleRowBodyVariant; children?: React.ReactNode },
) {
  const { variant, children, ...article } = props;
  const t = bg.useTranslations();

  const expanded = bg.useToggle({ name: `article-expanded-${article.id}` });
  const [addedSourceId, setAddedSourceId] = useState<SourceAddResponse["id"] | null>(null);
  const sourceAddFailure = bg.useToggle({ name: `article-source-add-failure-${article.id}` });

  const sourceAdd = bg.useMutation({
    perform: () =>
      fetch("/api/sources/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ url: article.open.homepage }),
      }),
    autoResetDelayMs: 5000,
    onSuccess: async (response) => {
      const { id }: SourceAddResponse = await response.json();
      sourceAddFailure.disable();
      setAddedSourceId(id);
    },
    onError: sourceAddFailure.enable,
  });

  return (
    <ArticleRail
      band={article.cues.band}
      markers={article.cues.markers.map((marker) => ArticleMarkers[marker])}
      {...variants[variant]}
    >
      <div data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
          {!article.title && <ArticleHomepage {...article} />}

          <ArticleTitle
            {...article}
            variant={expanded.on ? ArticleTitleVariant.expanded : ArticleTitleVariant.full}
          />

          {!article.title && addedSourceId === null && <ArticleSourceAdd {...article} mutation={sourceAdd} />}
        </div>

        {article.description && <ArticleDescription description={article.description} {...expanded} />}

        {article.title && (
          <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
            <ArticleHomepage {...article} />

            <ArticleOpenLink
              articleId={article.id}
              data-color="neutral-600"
              data-fs="xs"
              data-hover-color="neutral-200"
              data-minw="0"
              data-transform="truncate"
              href={article.open.article}
              open={ArticleOpenTargetOptions.article}
              title={article.url.full}
            >
              {article.url.full}
            </ArticleOpenLink>

            {addedSourceId === null && <ArticleSourceAdd {...article} mutation={sourceAdd} />}
          </div>
        )}
      </div>

      <div
        data-color="neutral-600"
        data-cross="center"
        data-fs="xs"
        data-mt="1"
        data-stack="x"
        data-wrap="wrap"
        style={{ rowGap: "var(--spacing-1)" }}
        {...ui.Gap.block}
      >
        <ArticleReadingTime {...article} />
        <ArticleSource {...article} />
        <ArticleComments {...article} />
        <bg.DateTime data-transform="font-variant-numeric" format="ago" value={article.createdAt} />
      </div>

      {addedSourceId !== null && sourceAdd.isDone && (
        <output aria-live="polite" data-fs="xs" data-tone="positive">
          <span>
            {t("article.source_add.success")}{" "}
            <Link params={{ sourceId: addedSourceId }} to="/sources/$sourceId">
              {article.url.host}
            </Link>
          </span>
        </output>
      )}

      {sourceAddFailure.on && (
        <output aria-live="assertive" data-fs="xs" data-tone="danger">
          {t("article.source_add.error", { host: article.url.host })}
        </output>
      )}

      {children}
    </ArticleRail>
  );
}
