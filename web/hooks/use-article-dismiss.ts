import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { ArticleDismissResponse } from "../../app/http/articles/article-dismiss";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { inboxRoute } from "../router";
import { ArticleUndoKind, useArticleUndo } from "./use-article-undo";

export function useArticleDismiss(article: ArticleUnreadItem) {
  const router = useRouter();
  const undo = useArticleUndo();

  return bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${article.id}/dismiss`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(article.revision),
      }),
    onSuccess: async (response) => {
      const { revision }: ArticleDismissResponse = await response.json();
      undo.set({
        id: article.id,
        revision,
        kind: ArticleUndoKind.dismissed,
        title: article.title,
        url: article.url,
      });
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
    },
    onError: () => router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true }),
  });
}
