import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleOpenLink } from "./article-open-link";

export enum ArticleTitleVariant {
  full = "full",
  compact = "compact",
  expanded = "expanded",
}

const headline = {
  "data-color": "neutral-100",
  "data-fs": "base",
  "data-fw": "semibold",
  "data-lh": "snug",
  "data-ls": "snug",
} as const;

const variants = {
  [ArticleTitleVariant.full]: { ...headline, "data-transform": "line-clamp" },
  [ArticleTitleVariant.compact]: { "data-fs": "sm", "data-transform": "truncate" },
  [ArticleTitleVariant.expanded]: headline,
} as const;

export function ArticleTitle(props: ArticleListItem<ArticleListSource> & { variant?: ArticleTitleVariant }) {
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenArticle, props.id);

  return (
    <ArticleOpenLink
      articleId={props.id}
      data-color="neutral-200"
      data-fw="medium"
      data-hover-color="neutral-0"
      data-minw="0"
      {...variants[props.variant ?? ArticleTitleVariant.full]}
      {...(!props.title && { "data-transform": "truncate" })}
      href={props.open.article}
      open={ArticleOpenTargetOptions.article}
      ref={shortcut.ref}
      title={props.title ?? props.url.full}
    >
      {props.title ?? (
        <>
          {props.url.host}
          <span data-fw="regular" data-opacity="medium">
            {props.url.path}
          </span>
        </>
      )}
    </ArticleOpenLink>
  );
}
