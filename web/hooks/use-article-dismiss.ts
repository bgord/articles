import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { api } from "../api";
import { useApiCall } from "./use-api-call";
import { ArticleUndoKind, useArticleUndo } from "./use-article-undo";
import { useInboxReload } from "./use-inbox-reload";

export function useArticleDismiss(article: ArticleUnreadItem) {
  const reload = useInboxReload();
  const undo = useArticleUndo();

  return useApiCall({
    perform: () =>
      api.patch("/articles/:articleId/dismiss", {
        params: { articleId: article.id },
        revision: article.revision,
      }),
    onSuccess: async ({ revision }) => {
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
