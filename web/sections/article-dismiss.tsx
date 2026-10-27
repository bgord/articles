import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleDismiss(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const router = useRouter();
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.DismissArticle, props.id);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${props.id}/dismiss`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: async () => {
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
