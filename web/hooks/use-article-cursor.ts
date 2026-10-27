import * as bg from "@bgord/ui";
import { createContext, useContext, useRef, useState } from "react";
import type { ArticleListItem } from "../../modules/articles/queries/list-unread-articles";
import type { ShortcutType } from "../services/shortcuts";

type ArticleId = ArticleListItem["id"];

type ArticleCursorState = { id: ArticleId | null; index: number };

const initial: ArticleCursorState = { id: null, index: 0 };

export function useArticleCursorState(ids: ReadonlyArray<ArticleId>) {
  const [state, setState] = useState<ArticleCursorState>(initial);

  const found = state.id === null ? -1 : ids.indexOf(state.id);
  const index = found >= 0 ? found : Math.min(state.index, ids.length - 1);
  const active = state.id === null ? null : (ids[index] ?? null);

  const moveTo = (target: number) => {
    const id = ids[target];

    if (id) setState({ id, index: target });
  };

  return {
    active,
    index,
    next: () => moveTo(active === null ? 0 : Math.min(index + 1, ids.length - 1)),
    previous: () => moveTo(active === null ? 0 : Math.max(index - 1, 0)),
    first: () => moveTo(0),
    last: () => moveTo(ids.length - 1),
    clear: () => setState(initial),
  };
}

export const ArticleCursorContext = createContext<ReturnType<typeof useArticleCursorState> | undefined>(
  undefined,
);

export function useArticleCursorActive(id: ArticleId) {
  return useContext(ArticleCursorContext)?.active === id;
}

export function useArticleShortcut<T extends HTMLElement>(shortcut: ShortcutType, id: ArticleId) {
  const ref = useRef<T>(null);
  const active = useArticleCursorActive(id);

  bg.useShortcuts({ [shortcut.trigger]: () => ref.current?.click() }, { enabled: active });

  return { ref };
}
