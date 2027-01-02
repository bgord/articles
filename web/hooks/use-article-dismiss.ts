import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { api } from "../api/client";
import { useApiMutation } from "./use-api-mutation";
import { ArticleUndoKind, useArticleUndo } from "./use-article-undo";
import { useInboxReload } from "./use-inbox-reload";

export function useArticleDismiss(article: ArticleUnreadItem) {
  const reload = useInboxReload();
  const undo = useArticleUndo();

  return useApiMutation({
    perform: () =>
      api.articles[":articleId"].dismiss.$patch({
        param: { articleId: article.id },
        header: bg.WeakETag.fromRevision(article.revision),
      }),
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
