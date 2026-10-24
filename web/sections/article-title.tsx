import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";

export enum ArticleTitleVariant {
  full = "full",
  compact = "compact",
}

const variants = {
  [ArticleTitleVariant.full]: { "data-transform": "line-clamp" },
  [ArticleTitleVariant.compact]: { "data-fs": "sm", "data-transform": "truncate" },
} as const;

export function ArticleTitle(props: ArticleListItem & { variant?: ArticleTitleVariant }) {
  return (
    <a
      data-color="neutral-200"
      data-fw="medium"
      data-hover-color="neutral-0"
      data-minw="0"
      {...variants[props.variant ?? ArticleTitleVariant.full]}
      {...(!props.title && { "data-transform": "truncate" })}
      href={props.url.full}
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
    </a>
  );
}
