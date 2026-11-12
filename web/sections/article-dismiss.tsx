import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { X } from "../icons";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleDismiss(props: ArticleUnreadItem & { mutation: bg.UseMutationReturnType }) {
  const t = bg.useTranslations();
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.DismissArticle, props.id);

  return (
    <ui.IconButton
      aria-busy={props.mutation.isLoading}
      aria-label={t("article.dismiss.cta")}
      disabled={props.mutation.isLoading}
      onClick={() => props.mutation.mutate()}
      ref={shortcut.ref}
      title={t("article.dismiss.cta")}
      tone="danger"
    >
      <X data-size="sm" />
    </ui.IconButton>
  );
}
