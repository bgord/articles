import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { ArticleClickbait } from "./article-clickbait";
import { ArticleHomepage } from "./article-homepage";
import { ArticleMeta } from "./article-meta";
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

export function ArticleRowBody(props: ArticleUnreadItem & { variant: ArticleRowBodyVariant }) {
  const { variant, ...article } = props;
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
    <div
      data-bwl="thin"
      data-grow="1"
      data-minw="0"
      data-pl="3"
      data-position="relative"
      data-stack="y"
      {...variants[variant]}
      {...ui.InterestRail[article.assessments.band]}
      {...(article.assessments.clickbait && { "data-bsl": "dashed" })}
      {...ui.Gap.inline}
    >
      <ArticleClickbait {...article} />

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

          <a
            data-color="neutral-600"
            data-fs="xs"
            data-hover-color="neutral-200"
            data-minw="0"
            data-transform="truncate"
            href={article.url.full}
            rel="noopener noreferrer"
            target="_blank"
            title={article.url.full}
          >
            {article.url.full}
          </a>

          {sourceAdded.off && <ArticleSourceAdd {...article} mutation={sourceAdd} />}
        </div>
      )}

      <ArticleMeta {...article} />

      {sourceAdded.on && sourceAdd.isDone && (
        <output aria-live="polite" data-fs="xs" data-tone="positive">
          {t("article.source_add.success", { host: article.homepage.host })}
        </output>
      )}

      {sourceAddFailure.on && (
        <output aria-live="assertive" data-fs="xs" data-tone="danger">
          {t("article.source_add.error", { host: article.homepage.host })}
        </output>
      )}
    </div>
  );
}
