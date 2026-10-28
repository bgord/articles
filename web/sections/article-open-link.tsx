import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import * as ui from "../components";

export function ArticleOpenLink(
  props: React.JSX.IntrinsicElements["a"] & {
    articleId: ArticleIdType;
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
