import { createContext, useCallback, useContext, useState } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";

export enum ArticleUndoKind {
  read = "read",
  dismissed = "dismissed",
}

export type ArticleUndoEntry = {
  id: ArticleUnreadItem["id"];
  revision: ArticleUnreadItem["revision"];
  title: ArticleUnreadItem["title"];
  url: ArticleUnreadItem["url"];
  kind: ArticleUndoKind;
};

export function useArticleUndoState() {
  const [entry, setEntry] = useState<ArticleUndoEntry | null>(null);

  const clear = useCallback(() => setEntry(null), []);

  return { entry, set: setEntry, clear };
}

export const ArticleUndoContext = createContext<ReturnType<typeof useArticleUndoState> | undefined>(
  undefined,
);

export function useArticleUndo() {
  const undo = useContext(ArticleUndoContext);

  /* v8 ignore next */
  if (!undo) throw new Error("useArticleUndo used outside ArticleUndoContext");

  return undo;
}
