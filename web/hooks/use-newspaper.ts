import { createContext, useContext, useReducer } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";

type ArticleId = ArticleUnreadItem["id"];

enum NewspaperMode {
  idle = "idle",
  selecting = "selecting",
  scheduled = "scheduled",
}

type NewspaperState = { mode: NewspaperMode; articleIds: ReadonlyArray<ArticleId> };

type NewspaperAction =
  { type: "open" } | { type: "close" } | { type: "schedule" } | { type: "toggle"; id: ArticleId };

const initial: NewspaperState = { mode: NewspaperMode.idle, articleIds: [] };

function reducer(state: NewspaperState, action: NewspaperAction): NewspaperState {
  if (action.type === "open") return { mode: NewspaperMode.selecting, articleIds: [] };
  if (action.type === "close") return initial;
  if (action.type === "schedule") return { mode: NewspaperMode.scheduled, articleIds: [] };

  return {
    mode: NewspaperMode.selecting,
    articleIds: state.articleIds.includes(action.id)
      ? state.articleIds.filter((id) => id !== action.id)
      : [...state.articleIds, action.id],
  };
}

export function useNewspaperState() {
  const [state, dispatch] = useReducer(reducer, initial);

  return {
    articleIds: state.articleIds,
    active: state.mode === NewspaperMode.selecting,
    scheduled: state.mode === NewspaperMode.scheduled,
    full: state.articleIds.length >= NewspaperArticleCountMax,
    open: () => dispatch({ type: "open" }),
    close: () => dispatch({ type: "close" }),
    schedule: () => dispatch({ type: "schedule" }),
    toggle: (id: ArticleId) => dispatch({ type: "toggle", id }),
  };
}

export const NewspaperContext = createContext<ReturnType<typeof useNewspaperState> | undefined>(undefined);

export function useNewspaper() {
  const newspaper = useContext(NewspaperContext);

  /* v8 ignore next */
  if (!newspaper) throw new Error("useNewspaper used outside NewspaperContext");

  return newspaper;
}
