import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { ArticleDismissResponse } from "../../app/http/articles/article-dismiss";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { ArticleUndoKind, useArticleUndo } from "../hooks/use-article-undo";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleDismiss(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const router = useRouter();
  const undo = useArticleUndo();
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.DismissArticle, props.id);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${props.id}/dismiss`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: async (response) => {
      const { revision }: ArticleDismissResponse = await response.json();
      undo.set({
        id: props.id,
        revision,
        kind: ArticleUndoKind.dismissed,
        title: props.title,
        url: props.url,
      });
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
    },
  });

  return (
    <ui.IconButton
      aria-busy={mutation.isLoading}
      aria-label={t("article.dismiss.cta")}
      disabled={mutation.isLoading}
      onClick={() => mutation.mutate()}
      ref={shortcut.ref}
      title={t("article.dismiss.cta")}
      tone="danger"
    >
      <X data-size="sm" />
    </ui.IconButton>
  );
}
