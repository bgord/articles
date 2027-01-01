import * as bg from "@bgord/ui";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import type { ArticleReadResponse } from "../../app/http/articles/article-read";
import { ArticleUndoKind, useArticleUndo } from "./use-article-undo";
import { useInboxReload } from "./use-inbox-reload";

export function useArticleRead(article: ArticleUnreadItem) {
  const reload = useInboxReload();
  const undo = useArticleUndo();

  return bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${article.id}/read`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(article.revision),
      }),
    onSuccess: async (response) => {
      const { revision }: ArticleReadResponse = await response.json();
      undo.set({
        id: article.id,
        revision,
        kind: ArticleUndoKind.read,
        title: article.title,
        url: article.url,
      });
      await reload();
    },
    onError: reload,
  });
}
