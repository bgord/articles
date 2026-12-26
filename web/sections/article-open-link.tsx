import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { Articles } from "../api";
import * as ui from "../components";

export function ArticleOpenLink(
  props: React.JSX.IntrinsicElements["a"] & {
    articleId: ArticleIdType;
    open: ArticleOpenTargetOptions;
  },
) {
  const { articleId, open, ...rest } = props;

  return <ui.ExternalLink onClick={() => Articles.open(articleId, open)} {...rest} />;
}
