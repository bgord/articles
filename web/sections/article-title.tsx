import type { ArticleListSource } from "../../infra/adapters/articles/article-list-source.mapper";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleOpenLink } from "./article-open-link";

export enum ArticleTitleVariant {
  full = "full",
  compact = "compact",
}

const variants = {
  [ArticleTitleVariant.full]: { "data-transform": "line-clamp" },
  [ArticleTitleVariant.compact]: { "data-fs": "sm", "data-transform": "truncate" },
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
      data-stack="x"
      href={props.url.full}
      open={ArticleOpenTargetOptions.article}
      ref={shortcut.ref}
      title={props.title ?? props.url.full}
    >
      <span
        {...variants[props.variant ?? ArticleTitleVariant.full]}
        {...(!props.title && { "data-transform": "truncate" })}
      >
        {props.title ?? (
          <>
            {props.url.host}
            <span data-fw="regular" data-opacity="medium">
              {props.url.path}
            </span>
          </>
        )}
      </span>
    </ArticleOpenLink>
  );
}
