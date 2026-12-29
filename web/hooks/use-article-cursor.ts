import * as bg from "@bgord/ui";
import { createContext, useContext, useRef, useState } from "react";
import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import { BackgroundTab } from "../services/background-tab";
import * as ShortcutDefinitions from "../services/shortcuts";

type ArticleId = ArticleIdType;

type Selection = { id: ArticleId; index: number };

export function useArticleCursorState(ids: ReadonlyArray<ArticleId>) {
  const [selection, setSelection] = useState<Selection | null>(null);

  const found = selection ? ids.indexOf(selection.id) : -1;
  // eslint-disable-next-line no-nested-ternary
  const index = !selection ? -1 : found >= 0 ? found : Math.min(selection.index, ids.length - 1);

  const moveTo = (target: number) => {
    const clamped = Math.min(Math.max(target, 0), ids.length - 1);
    const id = ids[clamped];

    if (id) setSelection({ id, index: clamped });
  };

  return {
    active: ids[index] ?? null,
    index,
    next: () => moveTo(index + 1),
    previous: () => moveTo(index - 1),
    first: () => moveTo(0),
    last: () => moveTo(ids.length - 1),
    clear: () => setSelection(null),
    select: (id: ArticleId) => setSelection({ id, index }),
  };
}

export const ArticleCursorContext = createContext<ReturnType<typeof useArticleCursorState> | undefined>(
  undefined,
);

export function useArticleCursorActive(id: ArticleId) {
  return useContext(ArticleCursorContext)?.active === id;
}

export function useArticleShortcut<T extends HTMLElement>(
  shortcut: ShortcutDefinitions.ShortcutType,
  id: ArticleId,
) {
  const ref = useRef<T>(null);
  const active = useArticleCursorActive(id);

  bg.useShortcuts({ [shortcut.trigger]: () => ref.current?.click() }, { enabled: active });

  return { ref };
}

export function useArticleOpenShortcut(shortcut: ShortcutDefinitions.ShortcutType, id: ArticleId) {
  const ref = useRef<HTMLAnchorElement>(null);
  const active = useArticleCursorActive(id);

  const open = () => {
    if (ref.current) BackgroundTab.follow(ref.current);
  };

  bg.useShortcuts({ [shortcut.trigger]: open }, { enabled: active });

  return { ref };
}

export function useArticleListShortcuts<Entry, Cursor>(
  cursor: ReturnType<typeof useArticleCursorState>,
  list: bg.UseLoadMoreReturnType<Entry, Cursor>,
  options?: { enabled?: boolean },
) {
  bg.useShortcuts(
    {
      [ShortcutDefinitions.NextArticle.trigger]: () => {
        cursor.next();

        const nearEnd = cursor.index >= list.entries.length - 3;

        if (nearEnd && list.next !== null && list.state !== bg.LoadMoreState.loading) void list.more();
      },
      [ShortcutDefinitions.PreviousArticle.trigger]: cursor.previous,
    },
    { ...options, trigger: "hold" },
  );

  bg.useShortcuts(
    {
      [ShortcutDefinitions.FirstArticle.trigger]: cursor.first,
      [ShortcutDefinitions.LastArticle.trigger]: cursor.last,
      [ShortcutDefinitions.DeselectArticle.trigger]: cursor.clear,
    },
    options,
  );
}
