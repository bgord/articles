import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Check } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleRead(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const router = useRouter();
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.ReadArticle, props.id);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${props.id}/read`, {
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
      aria-label={t("article.read.cta")}
      disabled={mutation.isLoading}
      onClick={() => mutation.mutate()}
      ref={shortcut.ref}
      title={t("article.read.cta")}
      tone="positive"
    >
      <Check data-size="sm" />
    </ui.IconButton>
  );
}
