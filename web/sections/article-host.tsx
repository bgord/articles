import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleOpenLink } from "./article-open-link";

export function ArticleHost(props: ArticleUnreadItem) {
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenHomepage, props.id);

  return (
    <ArticleOpenLink
      articleId={props.id}
      data-color="neutral-600"
      data-fs="xs"
      data-hover-color="neutral-200"
      data-minw="0"
      data-transform="truncate"
      href={props.open.homepage}
      open={ArticleOpenTargetOptions.homepage}
      ref={shortcut.ref}
      title={props.url.full}
    >
      {props.url.host}
    </ArticleOpenLink>
  );
}
