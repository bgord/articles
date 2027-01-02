import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { MessageSquare } from "../icons";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleButton } from "./article-button";

export function ArticleCommentsOpen(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const shortcut = useArticleShortcut<HTMLAnchorElement>(ShortcutDefinitions.OpenComments, props.id);

  if (!props.open.comments) return null;

  return (
    <ArticleButton
      aria-label={t("article.comments.cta")}
      articleId={props.id}
      href={props.open.comments}
      open={ArticleOpenTargetOptions.comments}
      ref={shortcut.ref}
      title={t("article.comments.cta")}
    >
      <MessageSquare data-size="xs" />
    </ArticleButton>
  );
}
