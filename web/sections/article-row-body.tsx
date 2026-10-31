import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { ArticleComments } from "./article-comments";
import { ArticleHomepage } from "./article-homepage";
import { ArticleMarkers } from "./article-markers";
import { ArticleRail } from "./article-rail";
import { ArticleReadingTime } from "./article-reading-time";
import { ArticleSource } from "./article-source";
import { ArticleSourceAdd } from "./article-source-add";
import { ArticleTitle } from "./article-title";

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
  props: ArticleUnreadItem & { variant: ArticleRowBodyVariant; controls?: React.ReactNode },
) {
  const { variant, controls, ...article } = props;
  const t = bg.useTranslations();

  const sourceAdded = bg.useToggle({ name: `article-source-added-${article.id}` });
  const sourceAddFailure = bg.useToggle({ name: `article-source-add-failure-${article.id}` });

  const sourceAdd = bg.useMutation({
    perform: () =>
      fetch("/api/sources/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ url: article.homepage.url }),
      }),
    autoResetDelayMs: 5000,
    onSuccess: bg.exec([sourceAddFailure.disable, sourceAdded.enable]),
    onError: sourceAddFailure.enable,
  });

  return (
    <ArticleRail
      band={article.cues.band}
      markers={article.cues.markers.map((marker) => ArticleMarkers[marker])}
      {...variants[variant]}
    >
      <div data-stack="x" {...ui.Gap.cluster}>
        <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
          <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
            {!article.title && <ArticleHomepage {...article} />}

            <ArticleTitle {...article} />

            {!article.title && sourceAdded.off && <ArticleSourceAdd {...article} mutation={sourceAdd} />}
          </div>

          {article.description && (
            <p
              data-color="neutral-500"
              data-fs="sm"
              data-lines="3"
              data-transform="line-clamp"
              title={article.description}
            >
              {article.description}
            </p>
          )}

          {article.title && (
            <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
              <ArticleHomepage {...article} />

              <ui.ExternalLink
                data-color="neutral-600"
                data-fs="xs"
                data-hover-color="neutral-200"
                data-minw="0"
                data-transform="truncate"
                href={article.url.full}
                title={article.url.full}
              >
                {article.url.full}
              </ui.ExternalLink>

              {sourceAdded.off && <ArticleSourceAdd {...article} mutation={sourceAdd} />}
            </div>
          )}
        </div>

        {controls}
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

      {sourceAdded.on && sourceAdd.isDone && (
        <output aria-live="polite" data-fs="xs" data-tone="positive">
          {t("article.source_add.success", { host: article.url.host })}
        </output>
      )}

      {sourceAddFailure.on && (
        <output aria-live="assertive" data-fs="xs" data-tone="danger">
          {t("article.source_add.error", { host: article.url.host })}
        </output>
      )}
    </ArticleRail>
  );
}
