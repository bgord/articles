import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { Articles } from "../api";
import { useApiMutation } from "./use-api-mutation";
import { ArticleUndoKind, useArticleUndo } from "./use-article-undo";
import { useInboxReload } from "./use-inbox-reload";

export function useArticleDismiss(article: ArticleUnreadItem) {
  const reload = useInboxReload();
  const undo = useArticleUndo();

  return useApiMutation({
    perform: () => Articles.dismiss(article),
    onSuccess: async (response) => {
      const { revision } = await response.json();
      undo.set({
        id: article.id,
        revision,
        kind: ArticleUndoKind.dismissed,
        title: article.title,
        url: article.url,
      });
      await reload();
    },
    onError: reload,
  });
}
