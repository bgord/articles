import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";

export function ArticleTitle(props: ArticleUnreadItem) {
  return (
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
  );
}
