import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import * as ui from "../components";

export function ArticleOpenLink(
  props: React.JSX.IntrinsicElements["a"] & {
    articleId: ArticleListItem["id"];
    open: ArticleOpenTargetOptions;
  },
) {
  const { articleId, open, ...rest } = props;

  return (
    <ui.ExternalLink
      onClick={() =>
        fetch(`/api/articles/${articleId}/open`, {
          method: "POST",
          credentials: "include",
          keepalive: true,
          body: JSON.stringify({ target: open }),
        })
      }
      {...rest}
    />
  );
}
