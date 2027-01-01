import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import type { SourceAddResponse } from "../../app/http/sources/source-add";
import * as ui from "../components";
import { ArticleCommentsOpen } from "./article-comments-open";
import { ArticleDescription } from "./article-description";
import { ArticleHomepage } from "./article-homepage";
import { ArticleHost } from "./article-host";
import { ArticleMarkers } from "./article-markers";
import { ArticleOpen } from "./article-open";
import { ArticleRail } from "./article-rail";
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
      <div
        data-color="neutral-600"
        data-cross="center"
        data-fs="xs"
        data-mb="0-5"
        data-minw="0"
        data-stack="x"
        {...ui.Gap.cluster}
      >
        <ArticleSource {...article} />

        {article.title ? <ArticleHost {...article} /> : <ArticleHomepage {...article} />}

        {addedSourceId === null && <ArticleSourceAdd {...article} mutation={sourceAdd} />}
      </div>

      <div data-minw="0" data-stack="y" {...ui.Gap.text}>
        <ArticleTitle
          {...article}
          variant={expanded.on ? ArticleTitleVariant.expanded : ArticleTitleVariant.full}
        />

        {article.description && <ArticleDescription description={article.description} {...expanded} />}
      </div>

      <div
        data-color="neutral-600"
        data-cross="center"
        data-fs="xs"
        data-mt="1-5"
        data-stack="x"
        data-wrap="wrap"
        {...ui.Gap.cluster}
      >
        <ArticleOpen {...article} />
        <ArticleCommentsOpen {...article} />
        <bg.DateTime
          data-ml="1"
          data-transform="font-variant-numeric"
          format="ago"
          value={article.createdAt}
        />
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
